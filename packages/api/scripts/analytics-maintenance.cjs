'use strict';
// FeelCurve analytics retention maintenance. Dry-run by default; deleting requires --prune.
const fs = require('node:fs');
const path = require('node:path');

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

async function main() {
  const cutoffDay = Math.floor((Date.now() + BEIJING_OFFSET_MS) / DAY_MS) - RETENTION_DAYS;
  const cutoffDate = new Date(cutoffDay * DAY_MS - BEIJING_OFFSET_MS);
  const [usage, pageViews, mcpCalls, sessions, totals] = await Promise.all([
    prisma.usageEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.pageViewEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.mcpCallEvent.count({ where: { day: { lt: cutoffDay } } }),
    prisma.visitSession.count({ where: { lastActivityAt: { lt: cutoffDate } } }),
    Promise.all([prisma.usageEvent.count(), prisma.pageViewEvent.count(), prisma.mcpCallEvent.count(), prisma.visitSession.count(), prisma.promptCopy.aggregate({ _sum: { count: true } }), prisma.mcpPromptUse.aggregate({ _sum: { count: true } })]),
  ]);
  const report = {
    mode: args.has('--prune') ? 'prune' : 'dry-run',
    beijingDayCutoff: cutoffDay,
    retentionDays: RETENTION_DAYS,
    olderThanRetention: { usageEvents: usage, pageViewEvents: pageViews, mcpCallEvents: mcpCalls, visitSessions: sessions },
    totals: { usageEvents: totals[0], pageViewEvents: totals[1], mcpCallEvents: totals[2], visitSessions: totals[3], promptCopyRaw: totals[4]._sum.count ?? 0, mcpPromptRaw: totals[5]._sum.count ?? 0 },
    aggregatesPreserved: ['PromptCopy', 'PromptCopyDay', 'PromptCopyWindow', 'McpPromptUse'],
  };
  if (!args.has('--prune')) { process.stdout.write(JSON.stringify(report, null, 2) + '\n'); return; }
  if (!args.has('--yes')) { process.stderr.write('Pass --prune --yes to delete detail rows older than the retention window. Aggregates are never deleted.\n'); process.exitCode = 2; return; }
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
  await drain('UsageEvents', deleteOldUsage);
  await drain('PageViewEvents', deleteOldPages);
  await drain('McpCallEvents', deleteOldMcp);
  await drain('VisitSessions', deleteOldSessions);
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
}
main().catch((err) => { process.stderr.write((err && err.message ? err.message : String(err)) + '\n'); process.exitCode = 1; }).finally(() => prisma.$disconnect());
