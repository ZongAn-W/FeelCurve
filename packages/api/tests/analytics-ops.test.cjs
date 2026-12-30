const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { parseScriptArgs } = require('../scripts/database-cli.cjs');
const { weekStart } = require('../dist/analytics/growth-fields');
const { dayString, dayStartUtc } = require('../dist/analytics/time');

const API_DIR = join(__dirname, '..');
const DAY_MS = 86400000;
const BEIJING_OFFSET_MS = 8 * 3600000;

function statements(sql) {
  return sql.split(';').map((s) => s.split('\n').filter((line) => !line.trim().startsWith('--')).join('\n').trim()).filter(Boolean);
}

function runScript(name, args, env) {
  const result = spawnSync(process.execPath, [join(API_DIR, 'scripts', name), ...args], {
    cwd: API_DIR,
    env: {
      ...process.env,
      DATABASE_URL: env.databaseUrl,
      ANALYTICS_MAINTENANCE_LOCK: '',
      ANALYTICS_SALT: env.analyticsSalt || 'ops-test-salt',
      FEELCURVE_USAGE_PORT: '3001',
    },
    encoding: 'utf8',
    timeout: 120000,
  });
  let json = null;
  try { json = JSON.parse(result.stdout); } catch { /* assertion below reports raw output */ }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, json };
}

test('database CLI rejects empty, ambiguous, and duplicate options before choosing a database', () => {
  const parse = (args) => parseScriptArgs(args, { flags: ['prune', 'yes'] });
  assert.equal(parse(['--db', 'backup with spaces.db']).db, 'backup with spaces.db');
  assert.equal(parse(['--db=backup=2026.db']).db, 'backup=2026.db');
  for (const args of [
    ['--db'], ['--db='], ['--db', '   '], ['--db', '--prune', '--yes'],
    ['--db=one', '--db', 'two'], ['--prune', '--prune'], ['--yes=false'],
    ['--database', 'typo.db'], ['--db', 'backup', 'unquoted.db'], ['--', '--db=ignored'],
  ]) assert.throws(() => parse(args), undefined, args.join(' '));
});

test('analytics operations: preflight, rollup verification, maintenance lock and safe pruning', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'fc-ops-'));
  const dbFile = join(dir, 'target database.db');
  const databaseUrl = 'file:' + dbFile;
  const db = new PrismaClient({ datasourceUrl: databaseUrl });
  t.after(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });

  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  await db.$executeRawUnsafe('CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectFavorite_userId_slug_key" ON "EffectFavorite"("userId", "slug");');
  await db.$executeRawUnsafe('CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectLike_userId_slug_key" ON "EffectLike"("userId", "slug");');

  const apply = async (file) => {
    const sql = readFileSync(join(API_DIR, 'prisma/changes', file), 'utf8');
    for (const statement of statements(sql)) await db.$executeRawUnsafe(statement);
  };
  for (const file of [
    '20261227_prompt_copy.sql', '20261228_daily_copies.sql', '20261229_copy_window.sql',
    '20261228_mcp_usage.sql', '20261229_email_codes.sql',
  ]) await apply(file);

  // 1. Before the analytics migrations the read-only preflight fails and names the gap.
  const before = runScript('analytics-preflight.cjs', ['--db=' + dbFile], { databaseUrl });
  assert.equal(before.status, 1, before.stderr);
  assert.equal(before.json.ok, false);
  assert.equal(before.json.schema.ready, false);
  assert.ok(before.json.schema.missingTables.includes('GrowthEvent'));
  assert.ok(before.json.schema.missingTables.includes('DailyMetric'));
  assert.ok(before.json.schema.missingTables.includes('UsageEvent'));

  for (const file of [
    '20261228_admin_analytics.sql', '20261230_growth_analytics.sql', '20261230_mcp_search_telemetry.sql',
  ]) await apply(file);

  // 2. A migrated database without rollups still fails, unless the coverage check is explicitly skipped.
  const noRollups = runScript('analytics-preflight.cjs', ['--db=' + dbFile], { databaseUrl });
  assert.equal(noRollups.status, 1, noRollups.stderr);
  assert.equal(noRollups.json.schema.ready, true);
  assert.equal(noRollups.json.rollups.coverageComplete, false);
  assert.equal(noRollups.json.rollups.missingRollupDaysLast90.length, 90);
  assert.equal(noRollups.json.checks.find((item) => item.id === 'rollups.coverage').status, 'fail');

  const skipped = runScript('analytics-preflight.cjs', ['--db=' + dbFile, '--skip-rollup-coverage'], { databaseUrl });
  assert.equal(skipped.status, 0, skipped.stderr);
  assert.equal(skipped.json.ok, true);
  assert.equal(skipped.json.rollups.skipped, true);
  assert.equal(skipped.json.checks.find((item) => item.id === 'rollups.coverage').status, 'warn');

  // 3. The environment points to a separate database without rollups.
  // Passing a path must override it even in write mode, for both CLI syntaxes.
  const otherFile = join(dir, 'configured.db');
  await db.$executeRawUnsafe('VACUUM INTO ?', otherFile);
  const configured = { databaseUrl: 'file:' + otherFile };
  const otherBefore = readFileSync(otherFile);
  const rollup = runScript('analytics-maintenance.cjs', ['--db', dbFile, '--rollup'], configured);
  assert.equal(rollup.status, 0, rollup.stderr);
  assert.equal(rollup.json.databaseFile, realpathSync(dbFile));
  assert.deepEqual(readFileSync(otherFile), otherBefore);
  assert.equal(rollup.json.mode, 'rollup');
  assert.equal(rollup.json.rollupsWritten.days, 90);
  assert.equal(rollup.json.rollupVerification.complete, true);
  assert.ok(rollup.json.durationMs >= 0);
  assert.equal(existsSync(dbFile + '.analytics-maintenance.lock'), false);

  const ready = runScript('analytics-preflight.cjs', ['--db', dbFile], configured);
  assert.equal(ready.status, 0, ready.stderr);
  assert.equal(ready.json.databaseFile, realpathSync(dbFile));
  assert.equal(ready.json.ok, true);
  assert.equal(ready.json.rollups.coverageComplete, true);
  assert.equal(ready.json.rollups.missingRollupDaysLast90.length, 0);
  const other = runScript('analytics-preflight.cjs', ['--db=' + otherFile], { databaseUrl });
  assert.equal(other.status, 1, other.stderr);
  assert.equal(other.json.rollups.missingRollupDaysLast90.length, 90);
  const missing = join(dir, 'missing.db');
  const unknown = runScript('analytics-preflight.cjs', ['--db=' + missing], { databaseUrl });
  assert.equal(unknown.status, 1);
  assert.equal(existsSync(missing), false);
  const invalid = runScript('analytics-maintenance.cjs', ['--db', dbFile, '--db=' + otherFile, '--prune', '--yes'], configured);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Duplicate option --db/);
  assert.deepEqual(readFileSync(otherFile), otherBefore);

  // 4. Seed old detail rows and long-lived aggregates, then confirm the lock prevents concurrent pruning.
  const today = Math.floor((Date.now() + BEIJING_OFFSET_MS) / DAY_MS);
  const oldDay = today - 100;
  const oldDate = new Date(oldDay * DAY_MS - BEIJING_OFFSET_MS);
  const recentId = 'ops-usage-recent-' + randomUUID();
  const recentDay = Math.floor((Date.now() + BEIJING_OFFSET_MS) / DAY_MS);
  await db.usageEvent.create({ data: {
    day: oldDay, slug: 'magnetic-button', source: 'web', stack: 'react', variant: 'full', lang: 'zh',
    effective: true, dedupReason: 'ops_test', eventId: 'ops-usage-old-' + randomUUID(), occurredAt: oldDate,
  } });
  await db.usageEvent.create({ data: {
    day: recentDay, slug: 'magnetic-button', source: 'web', stack: 'react', variant: 'full', lang: 'zh',
    effective: true, dedupReason: 'ops_test', eventId: recentId,
  } });
  await db.pageViewEvent.create({ data: {
    day: oldDay, pagePath: '/', pageType: 'home', visitorMarker: 'ops-visitor-old',
    sessionId: 'ops-session-old', sourceChannel: 'direct', eventId: 'ops-page-old-' + randomUUID(), occurredAt: oldDate,
  } });
  await db.visitSession.create({ data: {
    day: oldDay, lastActivityAt: oldDate, startedAt: oldDate, visitorMarker: 'ops-visitor-old',
    sessionMarker: 'ops-session-old', entryPath: '/', exitPath: '/',
  } });
  await db.mcpCallEvent.create({ data: {
    day: oldDay, tool: 'search_effects', client: 'other', success: true, occurredAt: oldDate,
  } });
  await db.growthEvent.create({ data: {
    day: oldDay, name: 'cta_click', target: 'effect_card', occurredAt: oldDate, eventId: 'ops-growth-old-' + randomUUID(),
  } });
  await db.accountEvent.create({ data: {
    day: oldDay, action: 'login', method: 'email', success: true, occurredAt: oldDate,
  } });
  await db.visitorAttribution.create({ data: {
    visitorMarker: 'ops-visitor-attribution-old', firstDay: oldDay, firstSeenAt: oldDate, firstPath: '/', sourceChannel: 'direct',
  } });
  await db.userAttribution.create({ data: {
    userMarker: 'ops-user-attribution-old', signupDay: oldDay, cohortWeek: weekStart(oldDay),
    registerMethod: 'email', sourceChannel: 'direct', createdAt: oldDate,
  } });
  await db.promptCopy.create({ data: {
    slug: 'ops-preserved', stack: 'react', variant: 'full', lang: 'zh', count: 7, effectiveCount: 5,
  } });
  await db.mcpPromptUse.create({ data: {
    slug: 'ops-preserved', stack: 'react', variant: 'full', lang: 'zh', client: 'other', count: 3, effectiveCount: 2,
  } });

  // This signup expires today, but all three return days remain in the detail window.
  const signupDay = today - 90;
  const userMarker = 'ops-boundary-user';
  await db.userAttribution.create({ data: {
    userMarker, signupDay, cohortWeek: weekStart(signupDay), createdAt: dayStartUtc(signupDay),
    registerMethod: 'email', sourceChannel: 'google',
  } });
  for (const offset of [1, 7, 30]) {
    const day = signupDay + offset;
    await db.pageViewEvent.create({ data: {
      day, occurredAt: dayStartUtc(day), userMarker, pagePath: '/', pageType: 'home',
      visitorMarker: 'ops-boundary-visitor', sessionId: randomUUID(), sourceChannel: 'direct', eventId: randomUUID(),
    } });
  }
  await db.usageEvent.create({ data: {
    day: signupDay + 1, occurredAt: dayStartUtc(signupDay + 1), userMarker, slug: 'magnetic-button',
    source: 'web', stack: 'react', variant: 'full', lang: 'zh', effective: true, dedupReason: 'first_use', eventId: randomUUID(),
  } });
  const dry = runScript('analytics-maintenance.cjs', ['--db=' + dbFile], configured);
  assert.equal(dry.status, 0, dry.stderr);
  assert.equal(dry.json.beijingDayCutoff, today - 89);
  assert.equal(dry.json.olderThanRetention.userAttribution, 2);
  assert.equal(dry.json.olderThanRetention.pageViewEvents, 1);
  assert.equal(ready.json.retention.cutoffDay, dry.json.beijingDayCutoff);
  const { AdminService } = require('../dist/admin/admin.service');
  const admin = new AdminService(db);
  const settings = await admin.system();
  assert.deepEqual(settings.retention.pendingPrune, dry.json.olderThanRetention);
  assert.equal(settings.retention.lastRun, null);

  const lockFile = dbFile + '.analytics-maintenance.lock';
  writeFileSync(lockFile, JSON.stringify({ pid: process.pid, hostname: 'test', startedAt: new Date().toISOString(), token: 'held-by-test', mode: 'rollup' }));
  const locked = runScript('analytics-maintenance.cjs', ['--db=' + dbFile, '--prune', '--yes'], { databaseUrl });
  assert.equal(locked.status, 3, locked.stderr);
  assert.match(locked.stderr, /already running/);
  assert.equal(await db.usageEvent.count({ where: { day: oldDay } }), 1);
  assert.equal(JSON.parse(readFileSync(lockFile, 'utf8')).token, 'held-by-test');
  unlinkSync(lockFile);

  // 5. A completion marker alone must never allow destructive cleanup. Simulate
  // a missing signup summary even though rollup.done is present for every day.
  await db.$executeRawUnsafe(`CREATE TRIGGER drop_signup_summary AFTER INSERT ON DailyMetric
    WHEN NEW.scope = 'signup' AND NEW.day = ${signupDay}
    BEGIN DELETE FROM DailyMetric WHERE day = NEW.day AND scope = 'signup'; END`);
  const incomplete = runScript('analytics-maintenance.cjs', ['--db=' + dbFile, '--prune', '--yes'], configured);
  assert.equal(incomplete.status, 1);
  assert.match(incomplete.stderr, /Signup rollup verification failed/);
  assert.equal(await db.userAttribution.count({ where: { userMarker } }), 1);
  assert.equal(await db.usageEvent.count({ where: { day: oldDay } }), 1);
  assert.equal(await db.dailyMetric.count({ where: { scope: 'maintenance', metric: 'pruned' } }), 0);
  assert.equal(existsSync(lockFile), false);
  await db.$executeRawUnsafe('DROP TRIGGER drop_signup_summary');

  // 6. Prune verifies rollups first, removes expired detail, and keeps aggregates and recent detail.
  const pruned = runScript('analytics-maintenance.cjs', ['--db=' + dbFile, '--prune', '--yes'], configured);
  assert.equal(pruned.status, 0, pruned.stderr);
  assert.equal(pruned.json.mode, 'prune');
  assert.equal(pruned.json.rollupVerification.complete, true);
  assert.equal(pruned.json.removedUsageEvents, 1);
  assert.equal(pruned.json.removedPageViewEvents, 1);
  assert.equal(pruned.json.removedMcpCallEvents, 1);
  assert.equal(pruned.json.removedVisitSessions, 1);
  assert.equal(pruned.json.removedGrowthEvents, 1);
  assert.equal(pruned.json.removedAccountEvents, 1);
  assert.equal(pruned.json.removedVisitorAttribution, 1);
  assert.equal(pruned.json.removedUserAttribution, 2);
  assert.equal(pruned.json.removedTotal, 9);
  assert.deepEqual((await admin.system()).retention.lastRun, {
    finishedAt: pruned.json.finishedAt, mode: 'prune', removed: 9,
  });
  assert.equal(existsSync(lockFile), false);
  assert.equal(await db.usageEvent.count({ where: { day: oldDay } }), 0);
  assert.equal(await db.pageViewEvent.count({ where: { day: oldDay } }), 0);
  assert.equal(await db.mcpCallEvent.count({ where: { day: oldDay } }), 0);
  assert.equal(await db.visitSession.count({ where: { day: oldDay } }), 0);
  assert.equal(await db.growthEvent.count({ where: { day: oldDay } }), 0);
  assert.equal(await db.accountEvent.count({ where: { day: oldDay } }), 0);
  assert.equal(await db.visitorAttribution.count({ where: { firstDay: oldDay } }), 0);
  assert.equal(await db.userAttribution.count({ where: { signupDay: oldDay } }), 0);
  assert.equal(await db.usageEvent.count({ where: { eventId: recentId } }), 1);
  const promptCopy = await db.promptCopy.findUniqueOrThrow({ where: { slug_stack_variant_lang: { slug: 'ops-preserved', stack: 'react', variant: 'full', lang: 'zh' } } });
  assert.equal(promptCopy.count, 7);
  assert.equal(promptCopy.effectiveCount, 5);
  const mcpUse = await db.mcpPromptUse.findUniqueOrThrow({ where: { slug_stack_variant_lang_client: { slug: 'ops-preserved', stack: 'react', variant: 'full', lang: 'zh', client: 'other' } } });
  assert.equal(mcpUse.count, 3);
  assert.ok(await db.dailyMetric.findFirst({ where: { day: oldDay, scope: 'rollup', metric: 'done' } }));
  const after = runScript('analytics-preflight.cjs', ['--db=' + dbFile], { databaseUrl });
  assert.equal(after.status, 0, after.stderr);
  assert.equal(after.json.ok, true);
  assert.equal(Object.values(after.json.retention.pendingPrune).reduce((sum, value) => sum + value, 0), 0);
  assert.equal(await db.userAttribution.count({ where: { userMarker } }), 0);
  assert.equal(await db.pageViewEvent.count({ where: { userMarker } }), 3);

  // 7. Check the actual report, not just the rollup.done marker. Previously
  // the second run replaced every return and activation with zero.
  const { GrowthService } = require('../dist/analytics/growth.service');
  const growth = new GrowthService(db, { get: () => 'ops-test-salt' });
  const checkCohort = async () => {
    const when = dayString(signupDay);
    const report = await growth.report({ from: when, to: when });
    const cohort = report.cohorts.find((row) => row.channel === 'google');
    assert.ok(cohort);
    assert.equal(report.metrics.activatedUsers, 1);
    assert.deepEqual(
      [cohort.size, cohort.activated, cohort.d1Core, cohort.d1Users, cohort.d7Users, cohort.d30Users],
      [1, 1, 1, 1, 1, 1],
    );
  };
  await checkCohort();
  const repeated = runScript('analytics-maintenance.cjs', ['--db', dbFile, '--prune', '--yes'], configured);
  assert.equal(repeated.status, 0, repeated.stderr);
  assert.equal(repeated.json.removedUserAttribution, 0);
  assert.equal(repeated.json.removedTotal, 0);
  assert.deepEqual(readFileSync(otherFile), otherBefore);
  await checkCohort();
});
