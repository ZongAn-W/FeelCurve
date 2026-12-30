'use strict';
// FeelCurve analytics retention maintenance. Dry-run by default; deleting requires --prune.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['\"]|['\"]$/g, '');
  }
}
const args = new Set(process.argv.slice(2));
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--db=')) process.env.DATABASE_URL = 'file:' + path.resolve(arg.slice(5));
}
loadEnv();
if (!process.env.DATABASE_URL) { process.stderr.write('DATABASE_URL is not set.\n'); process.exit(1); }
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const DAY_MS = 86400000;
const BEIJING_OFFSET_MS = 8 * 3600000;
const RETENTION_DAYS = 90;
const BATCH = 5000;
const STARTED_MS = Date.now();
let releaseLock = () => {};

function databaseFilePath() {
  const raw = process.env.DATABASE_URL ?? '';
  const withoutScheme = raw.startsWith('file:') ? raw.slice(5) : raw;
  const file = withoutScheme.split('?')[0];
  if (!file) return null;
  // Prisma resolves relative SQLite paths against prisma/schema.prisma, not
  // against the process working directory. Keep the lock next to that file.
  return path.isAbsolute(file) ? file : path.resolve(__dirname, '..', 'prisma', file);
}

function acquireLock(mode) {
  const dbFile = databaseFilePath();
  if (!dbFile) return () => {};
  const lockFile = process.env.ANALYTICS_MAINTENANCE_LOCK || dbFile + '.analytics-maintenance.lock';
  const token = randomUUID();
  const payload = JSON.stringify({ pid: process.pid, hostname: os.hostname(), startedAt: new Date().toISOString(), token, mode });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const fd = fs.openSync(lockFile, 'wx');
      try { fs.writeFileSync(fd, payload + '\n'); } finally { fs.closeSync(fd); }
      return () => {
        try {
          const current = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
          if (current.token === token) fs.unlinkSync(lockFile);
        } catch { /* lock already gone */ }
      };
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      let existing = null;
      let active = false;
      try {
        existing = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
        if (typeof existing.pid === 'number' && existing.pid > 0) {
          try { process.kill(existing.pid, 0); active = true; } catch (probe) { active = probe.code === 'EPERM'; }
        }
      } catch {
        try { active = Date.now() - fs.statSync(lockFile).mtimeMs < 3600000; } catch { active = false; }
      }
      if (active) {
        const owner = existing && existing.pid ? `pid ${existing.pid}` : 'another process';
        const error = new Error(`Analytics maintenance is already running (${owner}). Lock: ${lockFile}`);
        error.exitCode = 3;
        throw error;
      }
      try { fs.unlinkSync(lockFile); } catch (unlinkErr) { if (unlinkErr.code !== 'ENOENT') throw unlinkErr; }
    }
  }
  const error = new Error(`Could not acquire analytics maintenance lock: ${lockFile}`);
  error.exitCode = 3;
  throw error;
}

function growthService() {
  const { GrowthService } = require(path.join(__dirname, '..', 'dist', 'analytics', 'growth.service.js'));
  return new GrowthService(prisma, { get: (key) => process.env[key] });
}

async function rollupCoverage(today) {
  const fromDay = today - (RETENTION_DAYS - 1);
  const done = await prisma.dailyMetric.findMany({
    where: { scope: 'rollup', metric: 'done', day: { gte: fromDay, lte: today } },
    select: { day: true },
  });
  const have = new Set(done.map((row) => row.day));
  const missing = [];
  for (let day = fromDay; day <= today; day++) if (!have.has(day)) missing.push(day);
  const latest = await prisma.dailyMetric.findFirst({ where: { scope: 'rollup', metric: 'done' }, orderBy: { day: 'desc' }, select: { day: true } });
  return { latestRollupDay: latest?.day ?? null, missingRollupDaysLast90: missing };
}

async function verifyCoverage(fromDay, toDay, label) {
  const done = await prisma.dailyMetric.findMany({
    where: { scope: 'rollup', metric: 'done', day: { gte: fromDay, lte: toDay } },
    select: { day: true },
  });
  const have = new Set(done.map((row) => row.day));
  const missing = [];
  for (let day = fromDay; day <= toDay; day++) if (!have.has(day)) missing.push(day);
  if (missing.length) {
    const sample = missing.slice(0, 5).join(', ');
    throw new Error(`Rollup verification failed for ${label}: ${missing.length} day(s) missing (${sample}${missing.length > 5 ? ', ...' : ''}). Detail rows were not deleted.`);
  }
  return { fromDay, toDay, days: toDay - fromDay + 1, complete: true };
}

function finish(report) {
  report.finishedAt = new Date().toISOString();
  report.durationMs = Date.now() - STARTED_MS;
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
}

async function main() {
  const today = Math.floor((Date.now() + BEIJING_OFFSET_MS) / DAY_MS);
  const cutoffDay = today - RETENTION_DAYS;
  const cutoffDate = new Date(cutoffDay * DAY_MS - BEIJING_OFFSET_MS);
  const [usage, pageViews, mcpCalls, sessions, growthEvents, accountEvents, visitorAttribution, userAttribution, totals] = await Promise.all([
    prisma.usageEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.pageViewEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.mcpCallEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.visitSession.count({ where: { lastActivityAt: { lt: cutoffDate } } }),
    prisma.growthEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.accountEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.visitorAttribution.count({ where: { firstDay: { lt: cutoffDay } } }),
    prisma.userAttribution.count({ where: { signupDay: { lt: cutoffDay } } }),
    Promise.all([
      prisma.usageEvent.count(), prisma.pageViewEvent.count(), prisma.mcpCallEvent.count(), prisma.visitSession.count(),
      prisma.growthEvent.count(), prisma.accountEvent.count(), prisma.visitorAttribution.count(), prisma.userAttribution.count(),
      prisma.dailyMetric.count(), prisma.promptCopy.aggregate({ _sum: { count: true } }), prisma.mcpPromptUse.aggregate({ _sum: { count: true } }),
    ]),
  ]);
  const coverage = await rollupCoverage(today);
  const report = {
    mode: args.has('--prune') ? 'prune' : args.has('--rollup') ? 'rollup' : 'dry-run',
    startedAt: new Date(STARTED_MS).toISOString(),
    beijingDayCutoff: cutoffDay,
    retentionDays: RETENTION_DAYS,
    rollups: coverage,
    olderThanRetention: {
      usageEvents: usage, pageViewEvents: pageViews, mcpCallEvents: mcpCalls, visitSessions: sessions,
      growthEvents, accountEvents, visitorAttribution, userAttribution,
    },
    totals: {
      usageEvents: totals[0], pageViewEvents: totals[1], mcpCallEvents: totals[2], visitSessions: totals[3],
      growthEvents: totals[4], accountEvents: totals[5], visitorAttribution: totals[6], userAttribution: totals[7],
      dailyMetricRows: totals[8], promptCopyRaw: totals[9]._sum.count ?? 0, mcpPromptRaw: totals[10]._sum.count ?? 0,
    },
    aggregatesPreserved: ['PromptCopy', 'PromptCopyDay', 'PromptCopyWindow', 'McpPromptUse', 'DailyMetric'],
  };
  if (!args.has('--prune') && !args.has('--rollup')) { finish(report); return; }
  releaseLock = acquireLock(report.mode);
  const growth = growthService();
  if (args.has('--rollup') && !args.has('--prune')) {
    report.rollupsWritten = await growth.rollupRange(today - (RETENTION_DAYS - 1), today);
    report.rollupVerification = await verifyCoverage(today - (RETENTION_DAYS - 1), today, 'last 90 days');
    report.rollups = await rollupCoverage(today);
    finish(report);
    return;
  }
  if (!args.has('--yes')) { process.stderr.write('Pass --prune --yes to delete detail rows older than the retention window. Aggregates are never deleted.\n'); process.exitCode = 2; return; }
  // Materialize every day that still has detail rows before pruning, plus today's snapshot.
  const earliestCandidates = await Promise.all([
    prisma.usageEvent.aggregate({ _min: { day: true } }),
    prisma.pageViewEvent.aggregate({ _min: { day: true } }),
    prisma.mcpCallEvent.aggregate({ _min: { day: true } }),
    prisma.growthEvent.aggregate({ _min: { day: true } }),
    prisma.accountEvent.aggregate({ _min: { day: true } }),
    prisma.visitorAttribution.aggregate({ _min: { firstDay: true } }),
    prisma.userAttribution.aggregate({ _min: { signupDay: true } }),
  ]);
  const earliestDays = [
    earliestCandidates[0]._min.day, earliestCandidates[1]._min.day, earliestCandidates[2]._min.day,
    earliestCandidates[3]._min.day, earliestCandidates[4]._min.day, earliestCandidates[5]._min.firstDay,
    earliestCandidates[6]._min.signupDay,
  ].filter((value) => typeof value === 'number');
  const earliest = earliestDays.length ? Math.min(...earliestDays) : today;
  report.rollupsWritten = await growth.rollupRange(earliest, today);
  // Never delete a detail row unless every day up to today has a completed summary.
  report.rollupVerification = await verifyCoverage(earliest, today, `detail history ${earliest}..${today}`);
  report.rollups = await rollupCoverage(today);
  async function drain(name, run) {
    let removed = 0;
    for (;;) {
      const batch = await run();
      const count = typeof batch === 'number' ? batch : batch.count;
      removed += count;
      if (count < BATCH) break;
    }
    report['removed' + name] = removed;
  }
  // Delete in bounded batches so SQLite write locks stay short on the production server.
  async function deleteOldUsage() {
    const rows = await prisma.usageEvent.findMany({ where: { day: { lt: cutoffDay } }, select: { id: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.usageEvent.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
  }
  async function deleteOldPages() {
    const rows = await prisma.pageViewEvent.findMany({ where: { day: { lt: cutoffDay } }, select: { id: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.pageViewEvent.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
  }
  async function deleteOldMcp() {
    const rows = await prisma.mcpCallEvent.findMany({ where: { day: { lt: cutoffDay } }, select: { id: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.mcpCallEvent.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
  }
  async function deleteOldSessions() {
    const rows = await prisma.visitSession.findMany({ where: { lastActivityAt: { lt: cutoffDate } }, select: { id: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.visitSession.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
  }
  async function deleteOldGrowth() {
    const rows = await prisma.growthEvent.findMany({ where: { day: { lt: cutoffDay } }, select: { id: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.growthEvent.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
  }
  async function deleteOldAccountEvents() {
    const rows = await prisma.accountEvent.findMany({ where: { day: { lt: cutoffDay } }, select: { id: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.accountEvent.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
  }
  async function deleteOldVisitorAttribution() {
    const rows = await prisma.visitorAttribution.findMany({ where: { firstDay: { lt: cutoffDay } }, select: { visitorMarker: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.visitorAttribution.deleteMany({ where: { visitorMarker: { in: rows.map((r) => r.visitorMarker) } } });
  }
  async function deleteOldUserAttribution() {
    const rows = await prisma.userAttribution.findMany({ where: { signupDay: { lt: cutoffDay } }, select: { id: true }, take: BATCH });
    if (!rows.length) return 0;
    return prisma.userAttribution.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
  }
  await drain('UsageEvents', deleteOldUsage);
  await drain('PageViewEvents', deleteOldPages);
  await drain('McpCallEvents', deleteOldMcp);
  await drain('VisitSessions', deleteOldSessions);
  await drain('GrowthEvents', deleteOldGrowth);
  await drain('AccountEvents', deleteOldAccountEvents);
  await drain('VisitorAttribution', deleteOldVisitorAttribution);
  await drain('UserAttribution', deleteOldUserAttribution);
  finish(report);
}
main()
  .catch((err) => {
    process.stderr.write((err && err.message ? err.message : String(err)) + '\n');
    process.exitCode = err && err.exitCode ? err.exitCode : 1;
  })
  .finally(async () => {
    releaseLock();
    await prisma.$disconnect();
  });
