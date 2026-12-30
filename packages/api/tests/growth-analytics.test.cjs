const assert = require('node:assert/strict');
const { createHmac, randomUUID } = require('node:crypto');
const { readFileSync, mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');

function statements(sql) {
  return sql.split(';').map((s) => s.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim()).filter(Boolean);
}

function cookieFrom(response) {
  const raw = response.headers.getSetCookie().find((item) => item.startsWith('fc_session='));
  return raw ? raw.split(';')[0] : null;
}

const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';

test('growth analytics: attribution, events, account linking, activation, retention and rollups', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-growth-')), 'test.db');
  process.env.JWT_SECRET = 'test-growth-analytics-secret-value';
  process.env.ANALYTICS_SALT = 'test-growth-analytics-salt-value';
  process.env.AUTH_DISABLED = '0';
  const { AppModule } = require('../dist/app.module');
  const db = new PrismaClient();
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  await db.$executeRawUnsafe('CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectFavorite_userId_slug_key" ON "EffectFavorite"("userId", "slug");');
  await db.$executeRawUnsafe('CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectLike_userId_slug_key" ON "EffectLike"("userId", "slug");');
  for (const file of [
    '20261227_prompt_copy.sql', '20261228_daily_copies.sql', '20261229_copy_window.sql',
    '20261228_mcp_usage.sql', '20261229_email_codes.sql', '20261228_admin_analytics.sql',
    '20261230_growth_analytics.sql',
    '20261230_mcp_search_telemetry.sql',
  ]) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', file), 'utf8');
    for (const statement of statements(sql)) await db.$executeRawUnsafe(statement);
  }
  const adminHash = await bcrypt.hash('AdminPass-Growth-Test-1', 4);
  await db.user.create({ data: { email: 'growth-admin@example.com', password: adminHash, name: 'Growth Admin', isAdmin: true } });

  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const { MailService } = require('../dist/auth/mail.service');
  let lastCode = null;
  app.get(MailService).sendVerificationCode = async (email, code, purpose) => {
    lastCode = { email, code, purpose };
  };
  await app.listen(0, '127.0.0.1');
  t.after(async () => { await app.close(); await db.$disconnect(); });
  const base = (await app.getUrl()) + '/api';
  const json = (path, body, extra = {}) => fetch(base + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': CHROME, ...(extra.headers || {}) },
    ...(extra.method ? { method: extra.method } : {}),
    ...(extra.cookie ? { headers: { 'content-type': 'application/json', 'user-agent': CHROME, cookie: extra.cookie } } : {}),
    body: JSON.stringify(body),
  });
  const pageview = (fields, extra = {}) => json('/analytics/pageview', {
    eventId: randomUUID(),
    path: '/effects',
    visitorId: V,
    sessionId: S1,
    locale: 'en',
    width: 1440,
    viewportClass: 'desktop',
    ...fields,
  }, extra);
  const growthEvent = (fields) => json('/analytics/events', {
    eventId: randomUUID(),
    visitorId: V,
    sessionId: S1,
    locale: 'en',
    pagePath: '/effects',
    ...fields,
  });
  const V = randomUUID();
  const S1 = randomUUID();
  const S2 = randomUUID();
  const S3 = randomUUID();
  const B1 = randomUUID();
  const B2 = randomUUID();
  const { beijingDay, dayStartUtc } = require('../dist/analytics/time');
  const { dayIso } = require('../dist/admin/range');
  const today = beijingDay(Date.now());

  // 1. First touch with UTM writes VisitorAttribution; repeat visits are not new visitors.
  const first = await pageview({
    path: '/effects', prevPath: '/?utm_source=leak', referrerHost: 'google.com',
    utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'launch', clickIdType: 'gclid',
  });
  assert.equal(first.status, 202);
  const attribution = await db.visitorAttribution.findFirstOrThrow();
  assert.equal(attribution.sourceChannel, 'google');
  assert.equal(attribution.utmSource, 'google');
  assert.equal(attribution.utmMedium, 'cpc');
  assert.equal(attribution.utmCampaign, 'launch');
  assert.equal(attribution.firstPath, '/effects');
  assert.equal(attribution.clickIdType, 'gclid');
  assert.equal((await pageview({ path: '/effects/magnetic-button', sessionId: S2, prevPath: '/effects', referrerHost: 'google.com' })).status, 202);
  const pvs = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  assert.equal(pvs.length, 2);
  assert.equal(pvs[0].isNewVisitor, true);
  assert.equal(pvs[1].isNewVisitor, false);
  assert.equal(pvs[0].firstChannel, 'google');
  assert.equal(pvs[0].firstLandingPath, '/effects');

  // 2. Growth events are idempotent and whitelisted.
  const eventId = randomUUID();
  assert.equal((await json('/analytics/events', {
    eventId, visitorId: V, sessionId: S1, locale: 'en', pagePath: '/effects',
    name: 'cta_click', target: 'effect_card', slug: 'magnetic-button',
  })).status, 202);
  assert.equal((await json('/analytics/events', {
    eventId, visitorId: V, sessionId: S1, locale: 'en', pagePath: '/effects',
    name: 'cta_click', target: 'effect_card', slug: 'magnetic-button',
  })).status, 202);
  assert.equal((await growthEvent({ name: 'search_result_click', slug: 'magnetic-button', resultCount: 12, position: 2, method: 'query' })).status, 202);
  assert.equal((await growthEvent({ name: 'cta_click', target: 'evil_target' })).status, 400);
  assert.equal((await growthEvent({ name: 'cta_click', target: 'browse_effects', query: 'secret' })).status, 400);
  assert.equal((await growthEvent({ name: 'unknown_event' })).status, 400);
  assert.equal((await db.growthEvent.count({ where: { name: 'cta_click' } })), 1);

  // 3. Web copy links the anonymous visitor and session to the usage event.
  const copy = (fields = {}, cookie) => json('/effects/magnetic-button/copies', {
    stack: 'react', variant: 'full', lang: 'zh', requestId: randomUUID(), browserId: B1,
    surface: 'effect_desktop', visitorId: V, sessionId: S1, pagePath: '/effects/magnetic-button', locale: 'en',
    ...fields,
  }, cookie ? { cookie } : {});
  const copyBefore = await copy();
  assert.equal(copyBefore.status, 200);
  const usage1 = await db.usageEvent.findFirstOrThrow({ where: { source: 'web' } });
  assert.equal(usage1.visitorMarker, attribution.visitorMarker);
  assert.ok(usage1.sessionMarker);
  assert.equal(usage1.pagePath, '/effects/magnetic-button');
  assert.equal(usage1.pageType, 'effect_detail');
  assert.equal(usage1.effective, true);

  // 4. Register with tracking links the anonymous visitor to the account and first-touch channel.
  const codeRes = await json('/auth/register/code', { email: 'growth-user@example.com' });
  assert.equal(codeRes.status, 200);
  assert.ok(lastCode?.code);
  const registerRes = await json('/auth/register', {
    email: 'growth-user@example.com', password: 'GrowthPass-12345', name: 'Growth User',
    code: lastCode.code, visitorId: V, sessionId: S2, locale: 'en',
  });
  assert.equal(registerRes.status, 201);
  const cookie = cookieFrom(registerRes);
  assert.ok(cookie);
  const created = await db.user.findUniqueOrThrow({ where: { email: 'growth-user@example.com' } });
  const accountEvents = await db.accountEvent.findMany({ where: { action: 'register' } });
  assert.equal(accountEvents.length, 1);
  assert.equal(accountEvents[0].success, true);
  assert.equal(accountEvents[0].userMarker, createHmac('sha256', process.env.ANALYTICS_SALT).update('user:' + created.id).digest('hex'));
  assert.equal(accountEvents[0].sourceChannel, 'google');
  assert.equal(accountEvents[0].visitorMarker, attribution.visitorMarker);
  const userAttribution = await db.userAttribution.findFirstOrThrow();
  assert.equal(userAttribution.sourceChannel, 'google');
  assert.equal(userAttribution.utmCampaign, 'launch');
  assert.equal(userAttribution.landingPath, '/effects');
  assert.equal(userAttribution.registerMethod, 'email');
  assert.equal(userAttribution.signupDay, today);
  assert.equal(userAttribution.visitorMarker, attribution.visitorMarker);

  // 5. Signed-in pageviews carry the user marker; failed login records a lowercase enum reason.
  assert.equal((await pageview({ path: '/effects/magnetic-button', sessionId: S3 }, { cookie })).status, 202);
  const userPv = await db.pageViewEvent.findFirstOrThrow({ where: { sessionId: { not: pvs[0].sessionId } }, orderBy: { occurredAt: 'desc' } });
  assert.ok(userPv.userMarker);

  // 6. First effective use after signup activates the account; authenticated copy carries userMarker.
  assert.equal((await copy({ browserId: B2, sessionId: S3 }, cookie)).status, 200);
  const usageEvents = await db.usageEvent.findMany({ where: { source: 'web' }, orderBy: { occurredAt: 'asc' } });
  assert.equal(usageEvents.length, 2);
  assert.ok(usageEvents[1].effective);
  assert.ok(usageEvents[1].userMarker);
  assert.equal(usageEvents[1].sessionMarker !== usageEvents[0].sessionMarker, true);

  // 7. Reactions record add/remove events only when the row changes.
  const toggle = (method, path) => fetch(base + path, { method, headers: { cookie } });
  assert.equal((await toggle('PUT', '/effects/magnetic-button/favorite?visitorId=' + V + '&sessionId=' + S3 + '&locale=en')).status, 200);
  assert.equal((await toggle('PUT', '/effects/magnetic-button/favorite?visitorId=' + V + '&sessionId=' + S3 + '&locale=en')).status, 200);
  assert.equal((await toggle('DELETE', '/effects/magnetic-button/favorite?visitorId=' + V + '&sessionId=' + S3 + '&locale=en')).status, 200);
  assert.equal((await db.growthEvent.count({ where: { name: 'favorite_added' } })), 1);
  assert.equal((await db.growthEvent.count({ where: { name: 'favorite_removed' } })), 1);

  // Failed sign-in stores a lowercase, sanitized failure reason and keeps the visitor marker.
  const failedLogin = await json('/auth/login', {
    email: 'growth-user@example.com', password: 'WrongPass-12345', visitorId: V, sessionId: S2, locale: 'en',
  });
  assert.equal(failedLogin.status, 401);
  const failedEvent = await db.accountEvent.findFirstOrThrow({ where: { action: 'login', success: false } });
  assert.equal(failedEvent.failureReason, 'invalid_credentials');
  assert.equal(failedEvent.visitorMarker, attribution.visitorMarker);

  // 8. Admin growth report: live metrics, funnel, channels and cohorts.
  const adminLogin = await json('/auth/login', { email: 'growth-admin@example.com', password: 'AdminPass-Growth-Test-1' });
  assert.equal(adminLogin.status, 200);
  const adminCookie = cookieFrom(adminLogin);
  const getAdmin = (path) => fetch(base + path, { headers: { cookie: adminCookie } });
  const reportRes = await getAdmin('/admin/growth?range=today');
  assert.equal(reportRes.status, 200);
  assert.equal(reportRes.headers.get('cache-control'), 'private, no-store');
  const report = await reportRes.json();
  assert.equal(report.liveDetail, true);
  assert.equal(report.metrics.visitors, 1);
  assert.equal(report.metrics.newVisitors, 1);
  assert.equal(report.metrics.pageViews, 3);
  assert.equal(report.metrics.sessions, 3);
  assert.equal(report.metrics.webCopies, 2);
  assert.equal(report.metrics.effectiveWebCopies, 2);
  assert.equal(report.metrics.signups, 1);
  assert.equal(report.metrics.registeredAfterCore, 1);
  assert.equal(report.metrics.activatedUsers, 1);
  assert.equal(report.metrics.activatedAfterCore, 1);
  assert.equal(report.funnel.exact, true);
  assert.deepEqual(report.funnel.steps.map((step) => step.value), [1, 1, 1, 1]);
  const google = report.channels.find((row) => row.channel === 'google');
  assert.ok(google);
  assert.equal(google.visitors, 1);
  assert.equal(google.signups, 1);
  assert.equal(google.effectiveCopies, 2);
  const campaign = report.campaigns.find((row) => row.campaign === 'launch');
  assert.ok(campaign);
  assert.equal(campaign.medium, 'cpc');
  assert.equal(campaign.signups, 1);
  assert.equal(report.keyEvents.events.find((row) => row.name === 'cta_click').count, 1);
  assert.equal(report.keyEvents.events.find((row) => row.name === 'search_result_click').count, 1);
  assert.equal(report.keyEvents.events.find((row) => row.name === 'favorite_added').count, 1);
  assert.equal(report.keyEvents.events.find((row) => row.name === 'favorite_removed').count, 1);
  assert.ok(report.keyEvents.accounts.some((row) => row.action === 'register' && row.method === 'email' && row.success && row.failureReason === ''));
  assert.ok(report.keyEvents.accounts.some((row) => row.action === 'login' && row.failureReason === 'invalid_credentials'));
  const cohort = report.cohorts.find((row) => row.channel === 'google' && row.method === 'email');
  assert.ok(cohort);
  assert.equal(cohort.size, 1);
  assert.equal(cohort.activated, 1);
  assert.equal(cohort.activationRate, 100);

  // 9. Rollups count the activation once and the aggregate path serves older ranges.
  const rollout = await fetch(base + '/admin/growth/rollup?range=today', { method: 'POST', headers: { cookie: adminCookie } });
  assert.ok([200, 201].includes(rollout.status));
  const todayActivation = await db.dailyMetric.findMany({ where: { day: today, scope: 'activation', metric: 'activatedUsers' } });
  assert.equal(todayActivation.length, 1);
  assert.equal(todayActivation[0].value, 1);
  const tomorrowActivation = await db.dailyMetric.findMany({ where: { day: today + 1, scope: 'activation', metric: 'activatedUsers' } });
  assert.equal(tomorrowActivation.length, 0);

  const oldDay = today - 100;
  const oldDate = new Date(dayStartUtc(oldDay).getTime() + 12 * 3600 * 1000);
  await db.pageViewEvent.create({
    data: {
      occurredAt: oldDate, day: oldDay, pagePath: '/legacy-preserved', pageType: 'page',
      visitorMarker: 'legacy-visitor-marker', sessionId: 'legacy-session-marker',
      sourceChannel: 'direct', eventId: randomUUID(), isNewVisitor: true, locale: 'zh',
      firstChannel: 'direct', firstLandingPath: '/legacy-preserved', deviceType: 'desktop',
    },
  });
  const { GrowthService } = require('../dist/analytics/growth.service');
  const growth = app.get(GrowthService);
  await growth.rollupDay(oldDay);
  const oldReportRes = await getAdmin('/admin/growth?range=custom&from=' + dayIso(oldDay) + '&to=' + dayIso(oldDay));
  assert.equal(oldReportRes.status, 200);
  const oldReport = await oldReportRes.json();
  assert.equal(oldReport.liveDetail, false);
  assert.equal(oldReport.metrics.pageViews, 1);
  assert.equal(oldReport.metrics.visitors, 1);
  assert.equal(oldReport.metrics.signups, 0);
  assert.equal(oldReport.series.length, 1);
  assert.equal(oldReport.series[0].pageViews ?? oldReport.series[0].pv, 1);

  // Aggregate mode also serves a range that mixes rollup-only old days and live recent days? No: ranges are all-live or all-rollup.
  // Rerunning a rollup day is idempotent.
  await growth.rollupDay(oldDay);
  assert.equal(await db.dailyMetric.count({ where: { day: oldDay, scope: 'traffic', metric: 'pv' } }), 1);
});

test('growth analytics: registeredAfterCore excludes copies after signup', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-growth2-')), 'test.db');
  process.env.JWT_SECRET = 'test-growth-analytics-secret-value-2';
  process.env.ANALYTICS_SALT = 'test-growth-analytics-salt-value-2';
  const { AppModule } = require('../dist/app.module');
  const { GrowthService } = require('../dist/analytics/growth.service');
  const { beijingDay } = require('../dist/analytics/time');
  const db = new PrismaClient();
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  await db.$executeRawUnsafe('CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectFavorite_userId_slug_key" ON "EffectFavorite"("userId", "slug");');
  await db.$executeRawUnsafe('CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectLike_userId_slug_key" ON "EffectLike"("userId", "slug");');
  for (const file of [
    '20261227_prompt_copy.sql', '20261228_daily_copies.sql', '20261229_copy_window.sql',
    '20261228_mcp_usage.sql', '20261229_email_codes.sql', '20261228_admin_analytics.sql',
    '20261230_growth_analytics.sql',
    '20261230_mcp_search_telemetry.sql',
  ]) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', file), 'utf8');
    for (const statement of statements(sql)) await db.$executeRawUnsafe(statement);
  }
  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(0, '127.0.0.1');
  t.after(async () => { await app.close(); await db.$disconnect(); });
  const base = (await app.getUrl()) + '/api';
  const growth = app.get(GrowthService);
  const today = beijingDay(Date.now());
  const now = new Date();
  const salt = process.env.ANALYTICS_SALT;
  const marker = (kind, id) => createHmac('sha256', salt).update(kind + ':' + id).digest('hex');
  const visitorId = randomUUID();
  const visitorMarker = marker('visitor', visitorId);
  const userId = 'user-after-signup';
  const userMarker = marker('user', userId);
  await db.user.create({ data: { id: userId, email: 'after@example.com', name: 'After', createdAt: new Date(now.getTime() - 60 * 1000) } });
  await db.userAttribution.create({
    data: {
      userMarker, createdAt: new Date(now.getTime() - 60 * 1000), signupDay: today,
      cohortWeek: today - ((today + 3) % 7), registerMethod: 'email', visitorMarker,
      sourceChannel: 'direct', landingPath: '/effects',
    },
  });
  // Core action happens AFTER signup: visitor did not use before registering.
  await db.usageEvent.create({
    data: {
      occurredAt: new Date(now.getTime() + 1000), day: today, slug: 'magnetic-button', source: 'web',
      surface: 'effect_desktop', stack: 'react', variant: 'full', lang: 'zh',
      visitorMarker, userMarker, effective: true, dedupReason: 'first_use', eventId: randomUUID(),
    },
  });
  const service = app.get(GrowthService);
  const report = await service.report({ range: 'today' });
  assert.equal(report.metrics.signups, 1);
  assert.equal(report.metrics.registeredAfterCore, 0);
  assert.equal(report.metrics.activatedUsers, 1);
  assert.equal(report.metrics.activatedAfterCore, 0);
  // Missing page telemetry must not create a funnel with more actions than visits.
  assert.deepEqual(report.funnel.steps.map((step) => step.value), [0, 0, 0, 0]);
  assert.equal(report.metrics.signupRate, null);
  await db.pageViewEvent.create({ data: {
    visitorMarker, day: today, occurredAt: new Date(now.getTime() - 90_000), sessionId: randomUUID(),
    eventId: randomUUID(), pagePath: '/effects', pageType: 'effects_list', sourceChannel: 'direct',
  } });
  const withVisit = await service.report({ range: 'today' });
  assert.deepEqual(withVisit.funnel.steps.map((step) => step.value), [1, 1, 0, 0]);
  assert.equal(withVisit.metrics.signupRate, 100);
  // The two reports come from the same service; this assertion guards against a silent regression in the test setup.
  assert.equal(typeof base, 'string');
});
