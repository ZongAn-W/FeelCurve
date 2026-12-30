'use strict';
// Read-only deployment preflight for FeelCurve analytics schema, rollups and retention.
const fs = require('node:fs');
const path = require('node:path');

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const args = new Set(process.argv.slice(2));
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--db=')) process.env.DATABASE_URL = 'file:' + path.resolve(arg.slice(5));
}
loadEnv();
if (!process.env.DATABASE_URL) {
  process.stderr.write('DATABASE_URL is not set. Pass --db=<file> or run inside the API directory with .env.\n');
  process.exit(1);
}

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const DAY_MS = 86400000;
const BEIJING_OFFSET_MS = 8 * 3600000;
const RETENTION_DAYS = 90;
const REQUIRED_TABLES = [
  'User', 'EmailCode', 'EffectFavorite', 'EffectLike',
  'PromptCopy', 'PromptCopyDay', 'PromptCopyWindow', 'McpPromptUse',
  'UsageEvent', 'PageViewEvent', 'VisitSession', 'McpCallEvent',
  'VisitorAttribution', 'UserAttribution', 'AccountEvent', 'GrowthEvent', 'DailyMetric',
];
const REQUIRED_COLUMNS = {
  UsageEvent: ['visitorMarker', 'sessionMarker', 'userMarker', 'pagePath', 'pageType', 'locale', 'viewportClass'],
  PageViewEvent: ['isNewVisitor', 'locale', 'viewportClass', 'userMarker', 'firstChannel', 'utmSource', 'utmMedium', 'utmCampaign', 'clickIdType', 'firstLandingPath'],
  VisitSession: ['isNewVisitor', 'locale', 'viewportClass', 'userMarker', 'firstChannel', 'utmSource', 'utmMedium', 'utmCampaign', 'clickIdType', 'firstLandingPath'],
  McpCallEvent: ['resultCount', 'clientVersion'],
};

async function main() {
  const today = Math.floor((Date.now() + BEIJING_OFFSET_MS) / DAY_MS);
  const cutoffDay = today - RETENTION_DAYS;
  const cutoffDate = new Date(cutoffDay * DAY_MS - BEIJING_OFFSET_MS);
  const checks = [];
  const check = (id, status, message) => checks.push({ id, status, message });
  const generatedAt = new Date().toISOString();

  let integrity = 'unavailable';
  let sqliteVersion = null;
  let journalMode = null;
  try {
    const integrityRows = await prisma.$queryRawUnsafe('PRAGMA integrity_check');
    integrity = integrityRows[0]?.integrity_check ?? 'unknown';
    const versionRows = await prisma.$queryRawUnsafe('SELECT sqlite_version() AS version');
    sqliteVersion = versionRows[0]?.version ?? null;
    const journalRows = await prisma.$queryRawUnsafe('PRAGMA journal_mode');
    journalMode = journalRows[0]?.journal_mode ?? null;
  } catch (err) {
    check('database.integrity', 'fail', 'Could not query the database: ' + (err?.message ?? String(err)));
  }
  if (integrity !== 'unavailable') {
    check('database.integrity', integrity === 'ok' ? 'pass' : 'fail', `SQLite integrity_check: ${integrity}`);
  }
  if (journalMode && journalMode.toLowerCase() !== 'wal') {
    check('database.journal_mode', 'warn', `SQLite journal_mode is ${journalMode}; WAL is recommended for the live API database.`);
  }

  const tableRows = await prisma.$queryRawUnsafe("SELECT name FROM sqlite_master WHERE type = 'table'");
  const presentTables = new Set(tableRows.map((row) => row.name));
  const missingTables = REQUIRED_TABLES.filter((name) => !presentTables.has(name));
  const missingColumns = {};
  for (const [table, required] of Object.entries(REQUIRED_COLUMNS)) {
    if (!presentTables.has(table)) {
      missingColumns[table] = required.slice();
      continue;
    }
    const columns = await prisma.$queryRawUnsafe(`PRAGMA table_info("${table}")`);
    const present = new Set(columns.map((row) => row.name));
    const missing = required.filter((name) => !present.has(name));
    if (missing.length) missingColumns[table] = missing;
  }
  const schemaReady = missingTables.length === 0 && Object.keys(missingColumns).length === 0;
  const missingParts = [];
  if (missingTables.length) missingParts.push(`tables: ${missingTables.join(', ')}`);
  for (const [table, columns] of Object.entries(missingColumns)) missingParts.push(`${table}: ${columns.join(', ')}`);
  check(
    'schema.analytics',
    schemaReady ? 'pass' : 'fail',
    schemaReady ? `All ${REQUIRED_TABLES.length} analytics tables and required new columns are present.`
      : 'Analytics schema is incomplete. Missing ' + missingParts.join('; ') + '. Apply the incremental SQL files before starting traffic.',
  );

  const skipRollupCoverage = args.has('--skip-rollup-coverage');
  const fromDay = today - (RETENTION_DAYS - 1);
  let latestRollupDay = null;
  let missingRollupDaysLast90 = null;
  let coverageComplete = null;
  let pendingPrune = null;
  if (schemaReady) {
    const done = await prisma.dailyMetric.findMany({
      where: { scope: 'rollup', metric: 'done', day: { gte: fromDay, lte: today } },
      select: { day: true },
    });
    const have = new Set(done.map((row) => row.day));
    missingRollupDaysLast90 = [];
    for (let day = fromDay; day <= today; day++) if (!have.has(day)) missingRollupDaysLast90.push(day);
    const latest = await prisma.dailyMetric.findFirst({ where: { scope: 'rollup', metric: 'done' }, orderBy: { day: 'desc' }, select: { day: true } });
    latestRollupDay = latest?.day ?? null;
    coverageComplete = missingRollupDaysLast90.length === 0;
    if (coverageComplete) {
      check('rollups.coverage', 'pass', `Daily rollups cover the last ${RETENTION_DAYS} days through ${today}.`);
    } else if (skipRollupCoverage) {
      check('rollups.coverage', 'warn', `${missingRollupDaysLast90.length} of the last ${RETENTION_DAYS} days have no completed rollup. Coverage check skipped by --skip-rollup-coverage; run analytics-maintenance.cjs --rollup before enabling pruning.`);
    } else {
      check('rollups.coverage', 'fail', `${missingRollupDaysLast90.length} of the last ${RETENTION_DAYS} days have no completed rollup. Run node scripts/analytics-maintenance.cjs --rollup first.`);
    }
    const [usageEvents, pageViewEvents, mcpCallEvents, visitSessions, growthEvents, accountEvents, visitorAttribution, userAttribution] = await Promise.all([
      prisma.usageEvent.count({ where: { day: { lt: cutoffDay } } }),
      prisma.pageViewEvent.count({ where: { day: { lt: cutoffDay } } }),
      prisma.mcpCallEvent.count({ where: { day: { lt: cutoffDay } } }),
      prisma.visitSession.count({ where: { lastActivityAt: { lt: cutoffDate } } }),
      prisma.growthEvent.count({ where: { day: { lt: cutoffDay } } }),
      prisma.accountEvent.count({ where: { day: { lt: cutoffDay } } }),
      prisma.visitorAttribution.count({ where: { firstDay: { lt: cutoffDay } } }),
      prisma.userAttribution.count({ where: { signupDay: { lt: cutoffDay } } }),
    ]);
    pendingPrune = { usageEvents, pageViewEvents, mcpCallEvents, visitSessions, growthEvents, accountEvents, visitorAttribution, userAttribution };
    const pendingTotal = Object.values(pendingPrune).reduce((sum, value) => sum + value, 0);
    check('retention.queue', 'pass', pendingTotal ? `${pendingTotal} detail row(s) are older than ${RETENTION_DAYS} days and will be pruned by the next scheduled maintenance run.` : `No detail rows are older than ${RETENTION_DAYS} days.`);
  } else {
    check('rollups.coverage', 'fail', 'Skipped because the analytics schema is incomplete.');
  }

  if (journalMode === null && !checks.some((item) => item.id === 'database.integrity')) {
    check('database.integrity', 'fail', 'Database integrity check did not run.');
  }
  const saltSet = Boolean(process.env.ANALYTICS_SALT);
  check('environment.analytics_salt', saltSet ? 'pass' : 'warn', saltSet ? 'ANALYTICS_SALT is set.' : 'ANALYTICS_SALT is not set in this environment. The API falls back to JWT_SECRET; keep the value stable for hash continuity.');
  const portSet = Boolean(process.env.FEELCURVE_USAGE_PORT);
  check('environment.web_usage_port', portSet ? 'pass' : 'warn', portSet ? 'FEELCURVE_USAGE_PORT is set in this environment.' : 'FEELCURVE_USAGE_PORT is not set in this shell. Confirm it is configured on the Web process (PM2 ecosystem.config.cjs sets 3001).');

  const ok = !checks.some((item) => item.status === 'fail');
  process.stdout.write(JSON.stringify({
    ok,
    generatedAt,
    database: { integrity, sqliteVersion, journalMode },
    schema: { ready: schemaReady, requiredTables: REQUIRED_TABLES.length, missingTables, missingColumns },
    rollups: { retentionDays: RETENTION_DAYS, fromDay, toDay: today, latestRollupDay, missingRollupDaysLast90, coverageComplete, skipped: skipRollupCoverage },
    retention: { cutoffDay, pendingPrune },
    environment: { analyticsSaltSet: saltSet, webUsagePortSet: portSet },
    checks,
  }, null, 2) + '\n');
  if (!ok) process.exitCode = 1;
}

main().catch((err) => {
  process.stderr.write((err && err.message ? err.message : String(err)) + '\n');
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
