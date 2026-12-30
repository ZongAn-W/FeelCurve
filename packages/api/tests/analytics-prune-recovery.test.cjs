const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { existsSync, mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { GrowthService } = require('../dist/analytics/growth.service');
const { weekStart } = require('../dist/analytics/growth-fields');
const { beijingDay, dayStartUtc, dayString } = require('../dist/analytics/time');

const API_DIR = join(__dirname, '..');
const DAY_MS = 86400000;
const BEIJING_OFFSET_MS = 8 * 3600000;

function statements(sql) {
  return sql.split(';').map((s) => s.split('\n').filter((line) => !line.trim().startsWith('--')).join('\n').trim()).filter(Boolean);
}

function runPrune(dbFile, databaseUrl) {
  const result = spawnSync(process.execPath, [join(API_DIR, 'scripts', 'analytics-maintenance.cjs'), '--db', dbFile, '--prune', '--yes'], {
    cwd: API_DIR,
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
      ANALYTICS_MAINTENANCE_LOCK: '',
      ANALYTICS_SALT: 'prune-recovery-test',
      FEELCURVE_USAGE_PORT: '3001',
    },
    encoding: 'utf8',
    timeout: 120000,
  });
  let json = null;
  try { json = JSON.parse(result.stdout); } catch { /* the assertions report raw output */ }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, json };
}

async function setupDb(t) {
  const dir = mkdtempSync(join(tmpdir(), 'fc-prune-'));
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
    '20261228_mcp_usage.sql', '20261229_email_codes.sql', '20261228_admin_analytics.sql',
    '20261230_growth_analytics.sql', '20261230_mcp_search_telemetry.sql',
  ]) await apply(file);

  return { db, dbFile, databaseUrl };
}

function atDay(day, hour = 12) {
  return new Date(dayStartUtc(day).getTime() + hour * 3600000);
}

async function addPageView(db, { day, tag, userMarker, visitorMarker, occurredAt }) {
  return db.pageViewEvent.create({
    data: {
      id: randomUUID(), occurredAt: occurredAt ?? atDay(day), day, pagePath: '/', pageType: 'home',
      visitorMarker: visitorMarker ?? `v-${tag}`, sessionId: `s-${tag}`, sourceChannel: 'direct',
      eventId: `pv-${tag}`, userMarker: userMarker ?? `u-${tag}`, isNewVisitor: true,
    },
  });
}

async function addUsage(db, { day, tag, userMarker, visitorMarker, source = 'web', effective = true, occurredAt }) {
  return db.usageEvent.create({
    data: {
      id: randomUUID(), occurredAt: occurredAt ?? atDay(day), day, slug: 'demo', source, stack: 'ts',
      variant: 'a', lang: 'en', authenticated: false, effective, dedupReason: 'ok',
      eventId: `usage-${tag}`, visitorMarker: visitorMarker ?? `v-${tag}`, sessionMarker: `s-${tag}`,
      userMarker: userMarker ?? `u-${tag}`, pagePath: '/', pageType: 'home',
    },
  });
}

async function seedDay(db, { day, tag, userMarker, visitorMarker }) {
  const visitor = visitorMarker ?? `v-${tag}`;
  const user = userMarker ?? `u-${tag}`;
  const at = atDay(day);
  await addPageView(db, { day, tag, userMarker: user, visitorMarker: visitor, occurredAt: at });
  await addUsage(db, { day, tag, userMarker: user, visitorMarker: visitor, occurredAt: at });
  await db.mcpCallEvent.create({ data: { id: randomUUID(), occurredAt: at, day, tool: 'search', client: 'test', success: true } });
  await db.growthEvent.create({
    data: {
      id: randomUUID(), occurredAt: at, day, name: 'visit', visitorMarker: visitor,
      userMarker: user, eventId: `growth-${tag}`,
    },
  });
  await db.visitSession.create({
    data: {
      id: randomUUID(), startedAt: at, lastActivityAt: at, day, visitorMarker: visitor, sessionMarker: `s-${tag}`,
      entryPath: '/', exitPath: '/', pageViews: 1, sourceChannel: 'direct',
    },
  });
  await db.accountEvent.create({
    data: { id: randomUUID(), occurredAt: at, day, action: 'register', method: 'email', success: true, visitorMarker: visitor },
  });
  await db.visitorAttribution.create({
    data: { visitorMarker: visitor, firstSeenAt: at, firstDay: day, firstPath: '/', sourceChannel: 'direct' },
  });
  await db.userAttribution.create({
    data: {
      id: randomUUID(), userMarker: user, createdAt: at, signupDay: day, cohortWeek: weekStart(day),
      registerMethod: 'email', sourceChannel: 'direct', visitorMarker: visitor,
    },
  });
}

async function detailCounts(db, cutoffDay) {
  const cutoffDate = new Date(cutoffDay * DAY_MS - BEIJING_OFFSET_MS);
  return {
    usageEvents: await db.usageEvent.count({ where: { day: { lt: cutoffDay } } }),
    pageViewEvents: await db.pageViewEvent.count({ where: { day: { lt: cutoffDay } } }),
    mcpCallEvents: await db.mcpCallEvent.count({ where: { day: { lt: cutoffDay } } }),
    visitSessions: await db.visitSession.count({ where: { lastActivityAt: { lt: cutoffDate } } }),
    growthEvents: await db.growthEvent.count({ where: { day: { lt: cutoffDay } } }),
    accountEvents: await db.accountEvent.count({ where: { day: { lt: cutoffDay } } }),
    visitorAttribution: await db.visitorAttribution.count({ where: { firstDay: { lt: cutoffDay } } }),
    userAttribution: await db.userAttribution.count({ where: { signupDay: { lt: cutoffDay } } }),
  };
}

function countSum(counts) {
  return Object.values(counts).reduce((sum, value) => sum + value, 0);
}

async function daySnapshot(db, day) {
  const rows = await db.dailyMetric.findMany({ where: { day } });
  return rows.map((row) => [
    row.day, row.scope, row.dim1, row.dim2, row.dim3, row.dim4, row.metric, row.value, row.updatedAt.toISOString(),
  ].join('|')).sort();
}

async function metricValues(db) {
  const rows = await db.dailyMetric.findMany({ where: { scope: { not: 'maintenance' } } });
  return new Map(rows.map((row) => [[
    row.day, row.scope, row.dim1, row.dim2, row.dim3, row.dim4, row.metric,
  ].join('|'), row.value]));
}

async function metricRowCount(db) {
  return db.dailyMetric.count();
}

test('prune skips a partial old day when a finalized summary is reliable, and deletes nothing that is still covered', async (t) => {
  const { db, dbFile, databaseUrl } = await setupDb(t);
  const growth = new GrowthService(db, { get: () => 'prune-recovery-test' });
  const today = beijingDay();
  const cutoffDay = today - 89;
  const oldDay = today - 100;
  const recentDay = today - 5;
  const d30Day = oldDay + 30;

  await seedDay(db, { day: oldDay, tag: 'old' });
  await addPageView(db, { day: oldDay + 1, tag: 'old-d1', userMarker: 'u-old', visitorMarker: 'v-old' });
  await addUsage(db, { day: oldDay + 1, tag: 'old-d1', userMarker: 'u-old', visitorMarker: 'v-old' });
  await addPageView(db, { day: oldDay + 7, tag: 'old-d7', userMarker: 'u-old', visitorMarker: 'v-old' });
  await addPageView(db, { day: d30Day, tag: 'old-d30', userMarker: 'u-old', visitorMarker: 'v-old' });
  await seedDay(db, { day: recentDay, tag: 'recent' });

  await growth.rollupDay(oldDay);
  await growth.rollupDay(recentDay);
  // The summary was finalized right after its D30 window closed, long before today.
  await db.dailyMetric.updateMany({
    where: { day: oldDay, scope: 'rollup', metric: 'observedThrough' },
    data: { value: oldDay + 31 },
  });
  // Simulate an interrupted earlier cleanup: only this old day's page views are gone.
  await db.pageViewEvent.deleteMany({ where: { day: oldDay } });

  const preservedDay = await daySnapshot(db, oldDay);
  assert.ok(preservedDay.some((row) => row.includes('|traffic|') && row.includes('|pv|1|')), preservedDay.join('\n'));
  assert.ok(preservedDay.some((row) => row.includes('|activation|') && row.includes('|activatedUsers|1|')));
  assert.ok(preservedDay.some((row) => row.includes('|retention|') && row.includes('|D30|') && row.includes('|activeUsers|1|')));
  const summariesBefore = await metricValues(db);
  const oldBefore = await detailCounts(db, cutoffDay);
  assert.equal(oldBefore.pageViewEvents, 2);
  assert.ok(countSum(oldBefore) > 0);
  const retainedD30Before = await db.pageViewEvent.count({ where: { day: d30Day } });
  const recentDetailBefore = await db.pageViewEvent.count({ where: { day: recentDay } });

  const result = runPrune(dbFile, databaseUrl);
  assert.equal(result.status, 0, result.stderr + '\n' + result.stdout);
  assert.ok(result.json, result.stdout + result.stderr);
  const rollup = result.json.rollupsWritten;
  assert.deepEqual(rollup.skippedDays.map((item) => item.day), [oldDay]);
  assert.equal(rollup.skippedDays[0].date, dayString(oldDay));
  assert.match(rollup.skippedDays[0].reason, /existing.*summary.*preserved/i);
  assert.deepEqual(rollup.incompleteDays, []);
  assert.equal(rollup.toDay, today);
  assert.equal(rollup.completedDays, rollup.days);
  assert.equal(rollup.completedThroughDay, today);
  assert.equal(rollup.rolledUpDays, rollup.days - 1);
  assert.equal(result.json.rollupVerification.complete, true);
  assert.equal(result.json.beijingDayCutoff, cutoffDay);

  // The old summary is byte-for-byte untouched (including its timestamps and horizon).
  assert.deepEqual(await daySnapshot(db, oldDay), preservedDay);
  // Every summary that existed before the run still exists with the same value.
  const summariesAfter = await metricValues(db);
  for (const [key, value] of summariesBefore) assert.equal(summariesAfter.get(key), value, key);
  assert.ok(summariesAfter.size > summariesBefore.size, 'other days should now be rolled up as well');

  // Every pre-cutoff detail row was removed, nothing retained was touched.
  assert.deepEqual(await detailCounts(db, cutoffDay), {
    usageEvents: 0, pageViewEvents: 0, mcpCallEvents: 0, visitSessions: 0,
    growthEvents: 0, accountEvents: 0, visitorAttribution: 0, userAttribution: 0,
  });
  assert.equal(result.json.removedTotal, countSum(oldBefore));
  assert.equal(result.json.removedUsageEvents, oldBefore.usageEvents);
  assert.equal(result.json.removedPageViewEvents, oldBefore.pageViewEvents);
  assert.equal(await db.pageViewEvent.count({ where: { day: d30Day } }), retainedD30Before);
  assert.equal(await db.pageViewEvent.count({ where: { day: recentDay } }), recentDetailBefore);
  assert.equal(await db.pageViewEvent.count({ where: { day: { gte: cutoffDay } } }), recentDetailBefore + retainedD30Before);

  // The retained D30 day is still summarized correctly, and the maintenance marker was written.
  const d30Metrics = await db.dailyMetric.findMany({ where: { day: d30Day, scope: 'traffic', metric: 'pv' } });
  assert.equal(d30Metrics.reduce((sum, row) => sum + row.value, 0), 1);
  const markers = await db.dailyMetric.findMany({ where: { scope: 'maintenance', metric: 'pruned' } });
  assert.equal(markers.length, 1);
  assert.equal(markers[0].day, today);
  assert.equal(markers[0].value, countSum(oldBefore));
});

test('prune stops cleanly without a reliable summary, and resumes after the detail and summary are repaired', async (t) => {
  const { db, dbFile, databaseUrl } = await setupDb(t);
  const growth = new GrowthService(db, { get: () => 'prune-recovery-test' });
  const today = beijingDay();
  const cutoffDay = today - 89;
  const olderDay = today - 101;
  const brokenDay = today - 100;

  await seedDay(db, { day: olderDay, tag: 'older' });
  await seedDay(db, { day: brokenDay, tag: 'broken' });
  await growth.rollupDay(brokenDay);
  // The summary's data remains, but its completion markers are gone; only page views are missing.
  await db.dailyMetric.deleteMany({ where: { day: brokenDay, scope: 'rollup' } });
  await db.pageViewEvent.deleteMany({ where: { day: brokenDay } });

  const detailsBefore = await detailCounts(db, cutoffDay);
  const summariesBefore = await metricValues(db);
  const result = runPrune(dbFile, databaseUrl);
  assert.equal(result.status, 1);
  assert.ok(result.json, result.stdout + result.stderr);
  assert.match(result.stderr, new RegExp(dayString(brokenDay)));
  const rollup = result.json.rollupsWritten;
  assert.equal(rollup.skippedDays.length, 0);
  assert.deepEqual(rollup.incompleteDays.map((item) => item.day), [brokenDay]);
  assert.equal(rollup.incompleteDays[0].date, dayString(brokenDay));
  assert.match(rollup.incompleteDays[0].reason, /rollup|summary|marker/i);
  assert.equal(rollup.completedThroughDay, olderDay);
  assert.equal(rollup.completedDays, 1);
  assert.equal(rollup.rolledUpDays, 1);
  assert.equal(result.json.aborted.day, brokenDay);
  assert.equal(result.json.aborted.date, dayString(brokenDay));
  assert.match(result.json.aborted.reason, /rollup|summary|marker/i);

  // Nothing was deleted, no completion marker was written for the bad day, and no maintenance marker exists.
  assert.deepEqual(await detailCounts(db, cutoffDay), detailsBefore);
  const badMarkers = await db.dailyMetric.findMany({ where: { day: brokenDay, scope: 'rollup' } });
  assert.equal(badMarkers.length, 0);
  assert.equal(await db.dailyMetric.count({ where: { scope: 'maintenance', metric: 'pruned' } }), 0);
  assert.equal(existsSync(dbFile + '.analytics-maintenance.lock'), false);
  // The earlier day did complete its rollup; that progress is reusable on the next run.
  assert.equal(await db.dailyMetric.count({ where: { day: olderDay, scope: 'rollup', metric: 'done', value: 1 } }), 1);
  const summariesAfterAbort = await metricValues(db);
  for (const [key, value] of summariesBefore) assert.equal(summariesAfterAbort.get(key), value, key);

  // Repair the missing detail and rebuild the summary/markers, then the same prune run succeeds.
  await addPageView(db, { day: brokenDay, tag: 'broken-restored', userMarker: 'u-broken', visitorMarker: 'v-broken' });
  await growth.rollupDay(brokenDay);
  const detailsAfterRepair = await detailCounts(db, cutoffDay);
  assert.equal(detailsAfterRepair.pageViewEvents, detailsBefore.pageViewEvents + 1);

  const retry = runPrune(dbFile, databaseUrl);
  assert.equal(retry.status, 0, retry.stderr + '\n' + retry.stdout);
  assert.ok(retry.json, retry.stdout + retry.stderr);
  assert.deepEqual(retry.json.rollupsWritten.incompleteDays, []);
  assert.deepEqual(retry.json.rollupsWritten.skippedDays, []);
  assert.equal(retry.json.removedTotal, countSum(detailsAfterRepair));
  assert.deepEqual(await detailCounts(db, cutoffDay), {
    usageEvents: 0, pageViewEvents: 0, mcpCallEvents: 0, visitSessions: 0,
    growthEvents: 0, accountEvents: 0, visitorAttribution: 0, userAttribution: 0,
  });
  const brokenSummary = await db.dailyMetric.findMany({
    where: { day: brokenDay, OR: [{ scope: 'traffic', metric: 'pv' }, { scope: 'rollup', metric: { in: ['done', 'observedThrough'] } }] },
  });
  assert.equal(brokenSummary.filter((row) => row.scope === 'traffic').reduce((sum, row) => sum + row.value, 0), 1);
  assert.equal(brokenSummary.find((row) => row.metric === 'done').value, 1);
  assert.ok(brokenSummary.find((row) => row.metric === 'observedThrough').value >= today);
  assert.equal(await db.dailyMetric.count({ where: { scope: 'maintenance', metric: 'pruned' } }), 1);
});

test('a completed marker alone or a summary without its completeness marker never authorizes cleanup', async (t) => {
  const { db, dbFile, databaseUrl } = await setupDb(t);
  const growth = new GrowthService(db, { get: () => 'prune-recovery-test' });
  const today = beijingDay();
  const cutoffDay = today - 89;
  const oldDay = today - 100;

  await seedDay(db, { day: oldDay, tag: 'old' });
  await growth.rollupDay(oldDay);
  await db.pageViewEvent.deleteMany({ where: { day: oldDay } });
  // Keep done=1, remove only the observation horizon.
  await db.dailyMetric.deleteMany({ where: { day: oldDay, scope: 'rollup', metric: 'observedThrough' } });

  const detailsBefore = await detailCounts(db, cutoffDay);
  const failedHorizon = runPrune(dbFile, databaseUrl);
  assert.equal(failedHorizon.status, 1);
  assert.ok(failedHorizon.json, failedHorizon.stdout + failedHorizon.stderr);
  assert.deepEqual(failedHorizon.json.rollupsWritten.incompleteDays.map((item) => item.day), [oldDay]);
  assert.match(failedHorizon.json.rollupsWritten.incompleteDays[0].reason, /observedThrough|horizon/i);
  assert.equal(failedHorizon.json.rollupsWritten.skippedDays.length, 0);
  assert.equal(failedHorizon.json.rollupsWritten.completedThroughDay, null);
  assert.deepEqual(await detailCounts(db, cutoffDay), detailsBefore);
  assert.equal(await db.dailyMetric.count({ where: { scope: 'maintenance', metric: 'pruned' } }), 0);
  assert.equal(await db.dailyMetric.count({ where: { day: oldDay, scope: 'rollup', metric: 'observedThrough' } }), 0);
  assert.equal(await db.dailyMetric.count({ where: { day: oldDay, scope: 'rollup', metric: 'done', value: 1 } }), 1);

  // Restore the detail, rebuild a reliable summary, then remove only the overview completeness marker.
  await addPageView(db, { day: oldDay, tag: 'old-restored-1', userMarker: 'u-old', visitorMarker: 'v-old' });
  await growth.rollupDay(oldDay);
  await db.pageViewEvent.deleteMany({ where: { day: oldDay } });
  await db.dailyMetric.deleteMany({ where: { day: oldDay, scope: 'overview', metric: 'complete' } });
  const failedComplete = runPrune(dbFile, databaseUrl);
  assert.equal(failedComplete.status, 1);
  assert.ok(failedComplete.json, failedComplete.stdout + failedComplete.stderr);
  assert.deepEqual(failedComplete.json.rollupsWritten.incompleteDays.map((item) => item.day), [oldDay]);
  assert.match(failedComplete.json.rollupsWritten.incompleteDays[0].reason, /overview|complete/i);
  assert.deepEqual(await detailCounts(db, cutoffDay), detailsBefore);
  assert.equal(await db.dailyMetric.count({ where: { scope: 'maintenance', metric: 'pruned' } }), 0);
  assert.equal(await db.dailyMetric.count({ where: { day: oldDay, scope: 'overview', metric: 'complete' } }), 0);

  // Repair again and confirm the complete run succeeds.
  await addPageView(db, { day: oldDay, tag: 'old-restored-2', userMarker: 'u-old', visitorMarker: 'v-old' });
  await growth.rollupDay(oldDay);
  const repairedCounts = await detailCounts(db, cutoffDay);
  const success = runPrune(dbFile, databaseUrl);
  assert.equal(success.status, 0, success.stderr + '\n' + success.stdout);
  assert.ok(success.json, success.stdout + success.stderr);
  assert.equal(success.json.removedTotal, countSum(repairedCounts));
  assert.deepEqual(await detailCounts(db, cutoffDay), {
    usageEvents: 0, pageViewEvents: 0, mcpCallEvents: 0, visitSessions: 0,
    growthEvents: 0, accountEvents: 0, visitorAttribution: 0, userAttribution: 0,
  });
});

test('a same-table partial batch is skipped safely and a repeated prune is a no-op', async (t) => {
  const { db, dbFile, databaseUrl } = await setupDb(t);
  const growth = new GrowthService(db, { get: () => 'prune-recovery-test' });
  const today = beijingDay();
  const cutoffDay = today - 89;
  const oldDay = today - 100;
  const recentDay = today - 5;

  await seedDay(db, { day: oldDay, tag: 'old' });
  await addPageView(db, { day: oldDay, tag: 'old-p2', userMarker: 'u-old', visitorMarker: 'v-old' });
  await addPageView(db, { day: oldDay, tag: 'old-p3', userMarker: 'u-old', visitorMarker: 'v-old' });
  await addUsage(db, { day: oldDay, tag: 'old-u2', userMarker: 'u-old', visitorMarker: 'v-old' });
  await seedDay(db, { day: recentDay, tag: 'recent' });
  await growth.rollupDay(oldDay);
  await growth.rollupDay(recentDay);

  const fullSummary = await daySnapshot(db, oldDay);
  assert.ok(fullSummary.some((row) => row.includes('|traffic|') && row.includes('|pv|3|')), fullSummary.join('\n'));
  // Only one batch row disappeared from the same table; the old summary still knows about all three views.
  await db.pageViewEvent.delete({ where: { eventId: 'pv-old-p2' } });

  const detailsBefore = await detailCounts(db, cutoffDay);
  const summariesBefore = await metricValues(db);
  const changedOldDaySummary = await daySnapshot(db, oldDay);
  const first = runPrune(dbFile, databaseUrl);
  assert.equal(first.status, 0, first.stderr + '\n' + first.stdout);
  assert.ok(first.json, first.stdout + first.stderr);
  assert.deepEqual(first.json.rollupsWritten.skippedDays.map((item) => item.day), [oldDay]);
  assert.deepEqual(first.json.rollupsWritten.incompleteDays, []);
  assert.equal(first.json.removedTotal, countSum(detailsBefore));
  assert.equal(first.json.removedPageViewEvents, detailsBefore.pageViewEvents);
  assert.equal(first.json.removedUsageEvents, detailsBefore.usageEvents);
  // The preserved summary keeps pv=3, not the two surviving rows.
  assert.deepEqual(await daySnapshot(db, oldDay), changedOldDaySummary);
  assert.equal(await db.dailyMetric.count({ where: { day: oldDay, scope: 'traffic', metric: 'pv', value: 3 } }), 1);
  assert.deepEqual(await detailCounts(db, cutoffDay), {
    usageEvents: 0, pageViewEvents: 0, mcpCallEvents: 0, visitSessions: 0,
    growthEvents: 0, accountEvents: 0, visitorAttribution: 0, userAttribution: 0,
  });
  const recentRows = {
    pageViewEvents: await db.pageViewEvent.count({ where: { day: recentDay } }),
    usageEvents: await db.usageEvent.count({ where: { day: recentDay } }),
  };
  assert.deepEqual(recentRows, { pageViewEvents: 1, usageEvents: 1 });
  const summariesAfterFirst = await metricValues(db);
  for (const [key, value] of summariesBefore) assert.equal(summariesAfterFirst.get(key), value, key);

  // Running again must succeed, delete/rewrite no summaries, and leave no old detail behind.
  const dayRowsBefore = await daySnapshot(db, oldDay);
  const rowCountBefore = await metricRowCount(db);
  const summariesBeforeSecond = await metricValues(db);
  const second = runPrune(dbFile, databaseUrl);
  assert.equal(second.status, 0, second.stderr + '\n' + second.stdout);
  assert.ok(second.json, second.stdout + second.stderr);
  assert.equal(second.json.removedTotal, 0);
  for (const field of [
    'removedUsageEvents', 'removedPageViewEvents', 'removedMcpCallEvents', 'removedVisitSessions',
    'removedGrowthEvents', 'removedAccountEvents', 'removedVisitorAttribution', 'removedUserAttribution',
  ]) assert.equal(second.json[field], 0, field);
  assert.deepEqual(second.json.rollupsWritten.skippedDays, []);
  assert.deepEqual(second.json.rollupsWritten.incompleteDays, []);
  assert.deepEqual(await daySnapshot(db, oldDay), dayRowsBefore);
  assert.equal(await metricRowCount(db), rowCountBefore);
  const summariesAfterSecond = await metricValues(db);
  for (const [key, value] of summariesBeforeSecond) assert.equal(summariesAfterSecond.get(key), value, key);
  assert.equal(await db.pageViewEvent.count({ where: { day: recentDay } }), recentRows.pageViewEvents);
  assert.equal(await db.usageEvent.count({ where: { day: recentDay } }), recentRows.usageEvents);
  const marker = await db.dailyMetric.findMany({ where: { scope: 'maintenance', metric: 'pruned' } });
  assert.equal(marker.length, 1);
  assert.equal(marker[0].day, today);
  assert.equal(marker[0].value, 0);
});

test('a summary whose observation horizon is still open does not authorize cleanup', async (t) => {
  const { db, dbFile, databaseUrl } = await setupDb(t);
  const growth = new GrowthService(db, { get: () => 'prune-recovery-test' });
  const today = beijingDay();
  const cutoffDay = today - 89;
  const oldDay = today - 100;

  await seedDay(db, { day: oldDay, tag: 'old' });
  await growth.rollupDay(oldDay);
  await db.pageViewEvent.deleteMany({ where: { day: oldDay } });
  // The signup-day summary still has done=1 and its completeness marker, but
  // its observation stopped one day before the D30 horizon.
  await db.dailyMetric.updateMany({
    where: { day: oldDay, scope: 'rollup', metric: 'observedThrough' },
    data: { value: oldDay + 29 },
  });

  const detailsBefore = await detailCounts(db, cutoffDay);
  const failed = runPrune(dbFile, databaseUrl);
  assert.equal(failed.status, 1);
  assert.ok(failed.json, failed.stdout + failed.stderr);
  assert.deepEqual(failed.json.rollupsWritten.incompleteDays.map((item) => item.day), [oldDay]);
  assert.match(failed.json.rollupsWritten.incompleteDays[0].reason, /observedThrough|horizon/i);
  assert.equal(failed.json.rollupsWritten.skippedDays.length, 0);
  assert.equal(failed.json.aborted.day, oldDay);
  assert.deepEqual(await detailCounts(db, cutoffDay), detailsBefore);
  assert.equal(await db.dailyMetric.count({ where: { scope: 'maintenance', metric: 'pruned' } }), 0);
  assert.equal(await db.dailyMetric.count({ where: { day: oldDay, scope: 'traffic', metric: 'pv', value: 1 } }), 1);

  // Once the horizon is closed, the same partial old day is safe to skip.
  await db.dailyMetric.updateMany({
    where: { day: oldDay, scope: 'rollup', metric: 'observedThrough' },
    data: { value: oldDay + 30 },
  });
  const preserved = await daySnapshot(db, oldDay);
  const success = runPrune(dbFile, databaseUrl);
  assert.equal(success.status, 0, success.stderr + '\n' + success.stdout);
  assert.ok(success.json, success.stdout + success.stderr);
  assert.deepEqual(success.json.rollupsWritten.skippedDays.map((item) => item.day), [oldDay]);
  assert.deepEqual(success.json.rollupsWritten.incompleteDays, []);
  assert.equal(success.json.removedTotal, countSum(detailsBefore));
  assert.deepEqual(await daySnapshot(db, oldDay), preserved);
  assert.deepEqual(await detailCounts(db, cutoffDay), {
    usageEvents: 0, pageViewEvents: 0, mcpCallEvents: 0, visitSessions: 0,
    growthEvents: 0, accountEvents: 0, visitorAttribution: 0, userAttribution: 0,
  });
});
