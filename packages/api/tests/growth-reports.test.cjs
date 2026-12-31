const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { readFileSync, mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { GrowthService } = require('../dist/analytics/growth.service');
const { beijingDay, dayStartUtc, dayString } = require('../dist/analytics/time');
const { weekStart } = require('../dist/analytics/growth-fields');

const at = (day, minutes = 0) => new Date(dayStartUtc(day).getTime() + minutes * 60_000);
const range = (from, to = from) => ({ from: dayString(from), to: dayString(to) });
const signup = (signupDay, userMarker, visitorMarker, extra = {}) => ({
  signupDay, cohortWeek: weekStart(signupDay), userMarker, visitorMarker, createdAt: at(signupDay, 60),
  registerMethod: 'email', sourceChannel: 'direct', ...extra,
});
const view = (day, visitorMarker, extra = {}) => ({
  day, occurredAt: at(day), pagePath: '/', pageType: 'home', visitorMarker, sessionId: randomUUID(),
  sourceChannel: 'direct', eventId: randomUUID(), ...extra,
});
const copy = (day, visitorMarker, extra = {}) => ({
  day, visitorMarker, slug: 'magnetic-button', stack: 'react', variant: 'full', lang: 'zh', source: 'web',
  effective: true, dedupReason: 'first_use', eventId: randomUUID(), occurredAt: at(day, 90), ...extra,
});

test('growth: signup dates, retained statistics, campaign splits and incomplete periods', async (t) => {
  const db = new PrismaClient({ datasourceUrl: 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-growth-report-')), 'test.db') });
  t.after(() => db.$disconnect());
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY)');
  for (const change of ['20261228_admin_analytics', '20261230_growth_analytics']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', change + '.sql'), 'utf8');
    for (const statement of sql.replace(/^--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean)) {
      await db.$executeRawUnsafe(statement);
    }
  }
  const service = new GrowthService(db, { get: () => 'growth-report-test' });
  const today = beijingDay();
  const old = weekStart(today - 100);
  const sourceA = { utmCampaign: 'shared', utmSource: 'newsletter', utmMedium: 'email' };
  const sourceB = { utmCampaign: 'shared', utmSource: 'poster', utmMedium: 'qr' };
  await db.pageViewEvent.createMany({ data: [
    view(old, 'one', sourceA), view(old + 1, 'two', sourceB),
    view(today, 'one', sourceA), view(today, 'two', sourceB),
  ] });
  await db.userAttribution.createMany({ data: [
    signup(old, 'u1', 'one', sourceA), signup(old + 1, 'u2', 'two', sourceB),
    signup(today, 'today', 'one', sourceA),
  ] });
  await db.usageEvent.createMany({ data: [
    copy(old, 'one', { userMarker: 'u1' }), copy(old, 'one', { slug: 'nav-indicator' }),
    copy(old, 'one', { slug: 'jelly-toggle', surface: 'hero' }),
    copy(old + 1, 'two', { userMarker: 'u2' }),
    copy(today, 'one', { occurredAt: at(today, 20), effective: false, dedupReason: 'window_duplicate' }),
    copy(today, 'two'),
  ] });
  await service.rollupRange(old, old + 1);
  const historical = await service.report(range(old));
  assert.equal(historical.metrics.webCopies, 3);
  assert.equal(historical.metrics.copyVisitors, 1);
  assert.equal(historical.channels[0].copyVisitors, 1);
  assert.equal(historical.metrics.copyRate, 100);
  assert.equal(historical.metrics.signupRate, 100);
  assert.equal(historical.metrics.signups, 1);
  assert.equal(historical.metrics.activatedUsers, 1);
  assert.equal(historical.series[0].activatedUsers, 1);
  assert.equal(historical.cohorts[0].size, 1);
  const campaigns = (report) => report.campaigns.map((c) => [c.source, c.medium, c.visitors, c.effectiveCopies, c.signups]).sort();
  assert.deepEqual(campaigns(await service.report(range(old, old + 1))), [
    ['newsletter', 'email', 1, 3, 1], ['poster', 'qr', 1, 1, 1],
  ]);
  const live = await service.report({ range: 'today' });
  assert.equal(live.metrics.registeredAfterCore, 0);
  assert.equal(live.metrics.signupRate, 50);
  assert.deepEqual(live.funnel.steps.map((step) => step.value), [2, 1, 0, 0]);
  assert.equal(live.cohorts[0].d1Eligible, 0);
  assert.equal(live.cohorts[0].d1Rate, null);
  assert.equal(live.cohorts[0].d30CoreRate, null);
  assert.deepEqual(campaigns(live), [
    ['newsletter', 'email', 1, 0, 1], ['poster', 'qr', 1, 1, 0],
  ]);

  // Simulate an intraday snapshot that predates a later page view on that day.
  await db.dailyMetric.updateMany({
    where: { scope: 'rollup', day: today - 1, metric: 'observedThrough' }, data: { value: today - 1 },
  });
  await db.pageViewEvent.create({ data: view(today - 1, 'two') });
  const yesterday = await service.report({ range: 'yesterday' });
  assert.equal(yesterday.metrics.pageViews, 1);
  assert.equal(yesterday.series[0].pv, 1);

  // Pre-upgrade events used the tab ID even when the visit timed out.
  const legacyVisitDay = today - 2;
  for (const minutes of [0, 35]) {
    const instant = at(legacyVisitDay, minutes);
    await db.visitSession.create({ data: {
      visitorMarker: 'visitor', sessionMarker: 'tab', day: legacyVisitDay,
      entryPath: '/', exitPath: '/', startedAt: instant, lastActivityAt: instant,
    } });
    await db.pageViewEvent.create({ data: view(legacyVisitDay, 'visitor', { sessionId: 'tab', occurredAt: instant }) });
  }
  const oldVisits = await service.report(range(legacyVisitDay));
  assert.equal(oldVisits.metrics.sessions, 2);
  assert.equal(oldVisits.series[0].sessions, 2);

  // A previous period counted per day is not comparable with a live range UV.
  const coverage = Array.from({ length: 90 }, (_, i) => i + today - 179)
    .filter((day) => day !== old && day !== old + 1)
    .map((day) => ({ day, scope: 'rollup', metric: 'done', value: 1 }));
  await db.dailyMetric.createMany({ data: coverage });
  const ninety = await service.report({ range: '90d' });
  assert.equal(ninety.previous.visitors, null);
  assert.equal(ninety.previous.sessions, null);
  assert.equal(ninety.previous.pageViews, 2);
  assert.equal(ninety.previous.signups, 2);

  // Archived signup cohorts survive incomplete source data and subsequent reports.
  await db.userAttribution.deleteMany({ where: { signupDay: old } });
  await assert.rejects(service.rollupDay(old), /Incomplete source data/);
  assert.equal((await service.report(range(old))).metrics.activatedUsers, 1);

  // Old event-day retention remains readable without guessing signup-day activations.
  const legacy = old - 7;
  await db.dailyMetric.createMany({ data: [
    { day: legacy, scope: 'signup', dim1: 'direct', dim2: 'email', metric: 'signups', value: 1 },
    { day: legacy, scope: 'usage', dim1: 'direct', metric: 'rawCopies', value: 3 },
    { day: legacy + 1, scope: 'retention', dim1: String(legacy), dim2: 'direct', dim3: 'email', dim4: '1', metric: 'activeUsers', value: 1 },
    { day: legacy + 1, scope: 'activation', dim1: String(legacy), dim2: 'direct', dim3: 'email', metric: 'activatedUsers', value: 1 },
  ] });
  const archived = await service.report(range(legacy));
  assert.equal(archived.metrics.activatedUsers, null);
  assert.equal(archived.series[0].activatedUsers, null);
  assert.equal(archived.metrics.copyRate, null);
  assert.equal(archived.metrics.signupRate, null);
  assert.equal(archived.cohorts[0].d1Rate, 100);
  await assert.rejects(service.report({ unexpected: '1' }), /UNKNOWN_QUERY_PARAMETER/);
  await assert.rejects(service.rebuild({ unexpected: '1' }), /UNKNOWN_QUERY_PARAMETER/);

  // Multiple accounts from one browser do not multiply the funnel or conversion rate.
  const visitDay = today - 3;
  await db.pageViewEvent.create({ data: view(visitDay, 'shared') });
  await db.userAttribution.createMany({ data: [
    signup(visitDay, 'shared-a', 'shared'), signup(visitDay, 'shared-b', 'shared'),
  ] });
  await db.usageEvent.createMany({ data: [
    copy(visitDay, 'shared', { occurredAt: at(visitDay, 10) }),
    copy(visitDay, 'shared', { userMarker: 'shared-a' }),
    copy(visitDay, 'shared', { userMarker: 'shared-b' }),
    copy(visitDay, 'no-visit'),
  ] });
  const shared = await service.report(range(visitDay));
  assert.equal(shared.metrics.signups, 2);
  assert.equal(shared.metrics.signupRate, 100);
  assert.equal(shared.metrics.copyRate, 100);
  assert.deepEqual(shared.funnel.steps.map((step) => step.value), [1, 1, 1, 1]);

  // Older landing summaries were split by device and locale. Adding those
  // visitors repeats the same people; keep the reliable page views and mark
  // visitors as unknown instead of inventing a number.
  const splitDay = today - 130;
  await db.dailyMetric.createMany({ data: [
    { day: splitDay, scope: 'landing', dim1: 'direct', dim2: '/', dim3: 'desktop', dim4: 'zh', metric: 'visitors', value: 2 },
    { day: splitDay, scope: 'landing', dim1: 'direct', dim2: '/', dim3: 'mobile', dim4: 'en', metric: 'visitors', value: 3 },
    { day: splitDay, scope: 'landing', dim1: 'direct', dim2: '/', dim3: 'desktop', dim4: 'zh', metric: 'newVisitors', value: 2 },
    { day: splitDay, scope: 'landing', dim1: 'direct', dim2: '/', dim3: 'desktop', dim4: 'zh', metric: 'pv', value: 4 },
    { day: splitDay, scope: 'landing', dim1: 'direct', dim2: '/', dim3: 'mobile', dim4: 'en', metric: 'pv', value: 6 },
    { day: splitDay, scope: 'landing', dim1: 'search', dim2: '/effects', metric: 'visitors', value: 3 },
    { day: splitDay, scope: 'landing', dim1: 'search', dim2: '/effects', metric: 'newVisitors', value: 2 },
    { day: splitDay, scope: 'landing', dim1: 'search', dim2: '/effects', metric: 'pv', value: 5 },
    { day: splitDay + 1, scope: 'landing', dim1: 'direct', dim2: '/', metric: 'visitors', value: 1 },
    { day: splitDay + 1, scope: 'landing', dim1: 'direct', dim2: '/', metric: 'newVisitors', value: 1 },
    { day: splitDay + 1, scope: 'landing', dim1: 'direct', dim2: '/', metric: 'pv', value: 2 },
  ] });
  const splitReport = await service.report(range(splitDay, splitDay + 1));
  const homeLanding = splitReport.landings.find((row) => row.landing === '/');
  const effectsLanding = splitReport.landings.find((row) => row.landing === '/effects');
  assert.equal(splitReport.landingHistoryComplete, false);
  assert.equal(homeLanding.visitors, null);
  assert.equal(homeLanding.newVisitors, null);
  assert.equal(homeLanding.pageViews, 12);
  assert.equal(effectsLanding.visitors, 3);
  assert.equal(effectsLanding.pageViews, 5);
  const cleanReport = await service.report(range(splitDay + 1));
  assert.equal(cleanReport.landingHistoryComplete, true);
  assert.equal(cleanReport.landings[0].visitors, 1);
});

test('growth: historical detail without a summary is rebuilt, while unprovable days stay unavailable', async (t) => {
  const db = new PrismaClient({ datasourceUrl: 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-growth-history-')), 'test.db') });
  t.after(() => db.$disconnect());
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY)');
  for (const change of ['20261228_admin_analytics', '20261230_growth_analytics']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', change + '.sql'), 'utf8');
    for (const statement of sql.replace(/^--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean)) {
      await db.$executeRawUnsafe(statement);
    }
  }
  const service = new GrowthService(db, { get: () => 'growth-history-test' });
  const today = beijingDay();
  const old = today - 100;
  const missingOld = today - 95;
  await db.pageViewEvent.createMany({ data: [view(old, 'same'), view(old, 'same')] });
  assert.equal(await db.dailyMetric.count({ where: { day: old, scope: 'rollup', metric: 'done', value: 1 } }), 0);

  const rebuilt = await service.report(range(old));
  assert.equal(rebuilt.dataAvailable, true);
  assert.equal(rebuilt.liveDetail, false);
  assert.equal(rebuilt.metrics.pageViews, 2);
  assert.equal(rebuilt.metrics.visitors, 1);
  assert.equal(rebuilt.series[0].pv, 2);
  assert.equal(rebuilt.series[0].visitors, 1);
  assert.equal(await db.dailyMetric.count({ where: { day: old, scope: 'rollup', metric: 'done', value: 1 } }), 1);
  assert.equal(rebuilt.previous, null);

  const gap = await service.report(range(missingOld, missingOld));
  assert.equal(gap.dataAvailable, false);
  assert.deepEqual(gap.unavailableDays, [dayString(missingOld)]);
  assert.ok(gap.unavailableReasons.some((reason) => /missing_|partial_/.test(reason)), gap.unavailableReasons.join(','));
  assert.equal(gap.metrics.pageViews, 0);
  assert.equal(gap.series.length, 0);

  // A partial historical day whose detail no longer covers the trusted
  // archived value keeps the archive instead of overwriting it with detail.
  const partial = today - 140;
  await db.pageViewEvent.create({ data: view(partial, 'first') });
  await db.pageViewEvent.create({ data: view(partial, 'second') });
  await service.rollupDay(partial);
  await db.pageViewEvent.deleteMany({ where: { day: partial } });
  const preserved = await service.report(range(partial));
  assert.equal(preserved.dataAvailable, true);
  assert.equal(preserved.metrics.pageViews, 2);
  assert.equal(preserved.metrics.visitors, 2);
  assert.equal(await service.rollupDay(partial).then(() => 'written').catch(() => 'rejected'), 'rejected');
});

test('growth: landing visitors merge by day, channel and landing before the top 60 limit', async (t) => {
  const db = new PrismaClient({ datasourceUrl: 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-growth-landing-')), 'test.db') });
  t.after(() => db.$disconnect());
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY)');
  for (const change of ['20261228_admin_analytics', '20261230_growth_analytics']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', change + '.sql'), 'utf8');
    for (const statement of sql.replace(/^--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean)) {
      await db.$executeRawUnsafe(statement);
    }
  }
  const service = new GrowthService(db, { get: () => 'growth-landing-test' });
  const today = beijingDay();
  const old = today - 100;
  const recent = today - 2;
  const manyOld = today - 120;
  const manyRecent = today - 3;

  // Same visitor, same first-touch channel and landing, but different locales.
  await db.pageViewEvent.createMany({ data: [
    view(old, 'same', { locale: 'zh', firstChannel: 'direct', firstLandingPath: '/' }),
    view(old, 'same', { locale: 'en', firstChannel: 'direct', firstLandingPath: '/' }),
    view(recent, 'same', { locale: 'zh', firstChannel: 'direct', firstLandingPath: '/' }),
    view(recent, 'same', { locale: 'en', firstChannel: 'direct', firstLandingPath: '/' }),
  ] });
  await service.rollupDay(old);
  const archived = await service.report(range(old));
  const live = await service.report(range(recent));
  for (const report of [archived, live]) {
    const home = report.landings.filter((row) => row.channel === 'direct' && row.landing === '/');
    assert.equal(home.length, 1);
    assert.equal(home[0].visitors, 1);
    assert.equal(home[0].pageViews, 2);
  }
  assert.equal(live.liveDetail, true);
  assert.equal(archived.liveDetail, false);

  // More than 60 final groups must be sorted before truncation in both paths.
  const groups = (day, prefix) => {
    const rows = [];
    for (let i = 0; i < 65; i++) {
      const landing = `${prefix}/landing-${String(i).padStart(2, '0')}`;
      for (let n = 0; n <= i; n++) {
        rows.push(view(day, `visitor-${prefix}-${i}`, {
          firstChannel: 'direct', firstLandingPath: landing,
        }));
      }
    }
    return rows;
  };
  await db.pageViewEvent.createMany({ data: [...groups(manyOld, 'old'), ...groups(manyRecent, 'recent')] });
  await service.rollupDay(manyOld);
  for (const [day, prefix] of [[manyOld, 'old'], [manyRecent, 'recent']]) {
    const report = await service.report(range(day));
    assert.equal(report.landings.length, 60);
    assert.deepEqual(report.landings.slice(0, 2).map((row) => [row.landing, row.pageViews, row.visitors]), [
      [`${prefix}/landing-64`, 65, 1],
      [`${prefix}/landing-63`, 64, 1],
    ]);
    assert.equal(report.landings.at(-1).landing, `${prefix}/landing-05`);
    assert.equal(report.landings.at(-1).pageViews, 6);
    assert.ok(report.landings.every((row) => !row.landing.endsWith('/landing-04')));
  }
});

test('growth: overlapping traffic splits keep distinct daily visitors and sessions', async (t) => {
  const db = new PrismaClient({ datasourceUrl: 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-growth-traffic-')), 'test.db') });
  t.after(() => db.$disconnect());
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY)');
  for (const change of ['20261228_admin_analytics', '20261230_growth_analytics']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', change + '.sql'), 'utf8');
    for (const statement of sql.replace(/^--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean)) {
      await db.$executeRawUnsafe(statement);
    }
  }
  const service = new GrowthService(db, { get: () => 'growth-traffic-test' });
  const today = beijingDay();
  const old = today - 100;
  const recent = today - 3;
  const sourceA = { utmCampaign: 'shared', utmSource: 'newsletter', utmMedium: 'email' };
  const sourceB = { utmCampaign: 'shared', utmSource: 'poster', utmMedium: 'qr' };
  const archivedSession = randomUUID();
  const recentSession = randomUUID();
  await db.pageViewEvent.createMany({ data: [
    view(old, 'same', { ...sourceA, sessionId: archivedSession }),
    view(old, 'same', { ...sourceB, sessionId: archivedSession }),
    view(recent, 'same', { ...sourceA, sessionId: recentSession }),
    view(recent, 'same', { ...sourceB, sessionId: recentSession }),
  ] });
  await service.rollupDay(old);
  await service.rollupDay(recent);
  const archived = await service.report(range(old));
  const live = await service.report(range(recent));
  for (const report of [archived, live]) {
    assert.equal(report.metrics.visitors, 1);
    assert.equal(report.metrics.sessions, 1);
    assert.equal(report.metrics.pageViews, 2);
    assert.equal(report.series[0].visitors, 1);
    assert.equal(report.series[0].sessions, 1);
    assert.equal(report.series[0].pv, 2);
    const direct = report.channels.find((row) => row.channel === 'direct');
    assert.equal(direct.visitors, 1);
    assert.equal(direct.sessions, 1);
    assert.equal(direct.pageViews, 2);
  }
  assert.equal(live.liveDetail, true);
  assert.equal(archived.liveDetail, false);
});
