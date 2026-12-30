const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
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

test('admin analytics: permissions, events, totals, history, exports', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-admin-')), 'test.db');
  process.env.JWT_SECRET = 'test-admin-analytics-secret-value';
  const { AppModule } = require('../dist/app.module');
  const db = new PrismaClient();
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  await db.$executeRawUnsafe('CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectFavorite_userId_slug_key" ON "EffectFavorite"("userId", "slug");');
  await db.$executeRawUnsafe('CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectLike_userId_slug_key" ON "EffectLike"("userId", "slug");');
  for (const file of ['20261227_prompt_copy.sql', '20261228_daily_copies.sql', '20261229_copy_window.sql', '20261228_mcp_usage.sql', '20261229_email_codes.sql']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', file), 'utf8');
    for (const statement of statements(sql)) await db.$executeRawUnsafe(statement);
  }
  // Legacy aggregate rows exist before the admin release and must survive untouched.
  await db.$executeRawUnsafe("INSERT INTO PromptCopy (slug,stack,variant,lang,count,createdAt,updatedAt) VALUES ('nav-indicator','react','full','zh',5,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
  await db.$executeRawUnsafe("INSERT INTO PromptCopy (slug,stack,variant,lang,count,createdAt,updatedAt) VALUES ('magnetic-button','vue','compact','en',3,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
  await db.$executeRawUnsafe("INSERT INTO McpPromptUse (slug,stack,variant,lang,client,count,effectiveCount,createdAt,updatedAt) VALUES ('magnetic-button','react','full','zh','codex',4,2,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
  const adminMigration = readFileSync(join(__dirname, '../prisma/changes/20261228_admin_analytics.sql'), 'utf8');
  for (const statement of statements(adminMigration)) await db.$executeRawUnsafe(statement);
  const growthMigration = readFileSync(join(__dirname, '../prisma/changes/20261230_growth_analytics.sql'), 'utf8');
  for (const statement of statements(growthMigration)) await db.$executeRawUnsafe(statement);
  const mcpTelemetryMigration = readFileSync(join(__dirname, '../prisma/changes/20261230_mcp_search_telemetry.sql'), 'utf8');
  for (const statement of statements(mcpTelemetryMigration)) await db.$executeRawUnsafe(statement);
  assert.equal((await db.promptCopy.findFirstOrThrow({ where: { slug: 'nav-indicator' } })).count, 5);
  const adminHash = await bcrypt.hash('AdminPass-For-Test-Only', 4);
  const userHash = await bcrypt.hash('UserPass-For-Test-Only', 4);
  await db.user.create({ data: { email: 'admin@example.com', password: adminHash, name: 'Admin', isAdmin: true } });
  await db.user.create({ data: { email: 'user@example.com', password: userHash, name: 'User' } });
  await db.effectFavorite.create({ data: { userId: (await db.user.findUniqueOrThrow({ where: { email: 'user@example.com' } })).id, slug: 'magnetic-button' } });
  await db.effectLike.create({ data: { userId: (await db.user.findUniqueOrThrow({ where: { email: 'user@example.com' } })).id, slug: 'magnetic-button' } });

  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const { MailService } = require('../dist/auth/mail.service');
  let lastRegisterCode = null;
  app.get(MailService).sendVerificationCode = async (email, code, purpose) => {
    lastRegisterCode = { email, code, purpose };
  };
  await app.listen(0, '127.0.0.1');
  t.after(async () => { await app.close(); await db.$disconnect(); });
  const base = (await app.getUrl()) + '/api';
  const login = async (email, password) => fetch(base + '/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });

  // 1. Unauthenticated, normal user, admin.
  const unauthAdmin = await fetch(base + '/admin/overview');
  assert.equal(unauthAdmin.status, 401);
  assert.equal(unauthAdmin.headers.get('cache-control'), 'private, no-store');
  const userLogin = await login('user@example.com', 'UserPass-For-Test-Only');
  assert.equal(userLogin.status, 200);
  const userCookie = cookieFrom(userLogin);
  assert.ok(userCookie);
  const forbiddenAdmin = await fetch(base + '/admin/overview', { headers: { cookie: userCookie } });
  assert.equal(forbiddenAdmin.status, 403);
  assert.equal(forbiddenAdmin.headers.get('cache-control'), 'private, no-store');
  const adminLogin = await login('admin@example.com', 'AdminPass-For-Test-Only');
  assert.equal(adminLogin.status, 200);
  const adminBody = await adminLogin.json();
  assert.equal(adminBody.user.isAdmin, true);
  let adminCookie = cookieFrom(adminLogin);
  const adminGet = (path, cookie = adminCookie) => fetch(base + path, { headers: { cookie } });
  const overviewRes = await adminGet('/admin/overview?range=today');
  assert.equal(overviewRes.status, 200);
  assert.equal(overviewRes.headers.get('cache-control'), 'private, no-store');
  const overview = await overviewRes.json();
  assert.equal(overview.cumulative.users, 2);
  assert.equal(overview.cumulative.webRaw, 8);
  assert.equal(overview.cumulative.mcpRaw, 4);
  assert.equal(overview.cumulative.favorites, 1);
  assert.equal(overview.cumulative.likes, 1);
  assert.equal(overview.cumulative.effects, require('../dist/copies/catalog').liveSlugs.size);

  // 2. Register cannot become admin through extra fields; OAuth payloads never set isAdmin.
  const codeRes = await fetch(base + '/auth/register/code', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'newbie@example.com' }) });
  assert.equal(codeRes.status, 200);
  assert.equal(lastRegisterCode?.purpose, 'register');
  const reg = await fetch(base + '/auth/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'newbie@example.com', password: 'NewbiePass-123', name: 'New', isAdmin: true, code: lastRegisterCode.code }) });
  assert.equal(reg.status, 201);
  const regBody = await reg.json();
  assert.equal(regBody.user.isAdmin, false);
  assert.equal((await db.user.findUniqueOrThrow({ where: { email: 'newbie@example.com' } })).isAdmin, false);
  const newbieCookie = cookieFrom(reg);
  assert.equal((await fetch(base + '/admin/overview', { headers: { cookie: newbieCookie } })).status, 403);

  // 3. Logout only clears the cookie; password change rotates session version and revokes old JWTs.
  const changed = await fetch(base + '/auth/password', { method: 'POST', headers: { 'content-type': 'application/json', cookie: adminCookie }, body: JSON.stringify({ currentPassword: 'AdminPass-For-Test-Only', newPassword: 'NewAdminPass-For-Test-Only' }) });
  assert.equal(changed.status, 200);
  const newAdminCookie = cookieFrom(changed);
  assert.ok(newAdminCookie && newAdminCookie !== adminCookie);
  assert.equal((await adminGet('/admin/overview', adminCookie)).status, 401);
  assert.equal((await adminGet('/admin/overview', newAdminCookie)).status, 200);
  adminCookie = newAdminCookie;

  // Wrong password throttling (5 failures on the same account+ip).
  for (let i = 0; i < 5; i++) assert.equal((await login('admin@example.com', 'wrong-password')).status, 401);
  assert.equal((await login('admin@example.com', 'NewAdminPass-For-Test-Only')).status, 429);

  // 4. Revoking isAdmin removes access immediately even with a valid session cookie.
  await db.user.update({ where: { email: 'admin@example.com' }, data: { isAdmin: false } });
  assert.equal((await adminGet('/admin/overview')).status, 403);
  await db.user.update({ where: { email: 'admin@example.com' }, data: { isAdmin: true } });
  assert.equal((await adminGet('/admin/overview')).status, 200);

  // 5. Web copies: same visitor 10 times -> raw +10, effective +1; repeated requestId is idempotent.
  const browserId = randomUUID();
  const copy = (slug, fields = {}) => fetch(base + '/effects/' + slug + '/copies', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36' }, body: JSON.stringify({ stack: 'react', variant: 'full', lang: 'zh', requestId: randomUUID(), browserId, surface: 'hero', ...fields }) });
  for (let i = 0; i < 10; i++) assert.equal((await copy('magnetic-button')).status, 200);
  const retryId = randomUUID();
  assert.equal((await copy('magnetic-button', { requestId: retryId })).status, 200);
  assert.equal((await copy('magnetic-button', { requestId: retryId })).status, 200);
  assert.equal((await copy('magnetic-button', { surface: 'private-ad' })).status, 400);
  assert.equal((await copy('magnetic-button', { effective: true })).status, 400);
  const otherBrowser = randomUUID();
  assert.equal((await copy('elastic-slider', { browserId: otherBrowser, stack: 'vue', variant: 'retrofit', lang: 'en', surface: 'effect_mobile' })).status, 200);
  const webEvents = await db.usageEvent.findMany({ where: { slug: 'magnetic-button', source: 'web' } });
  assert.equal(webEvents.length, 11);
  assert.equal(webEvents.filter((e) => e.effective).length, 1);
  assert.equal(webEvents.filter((e) => e.dedupReason === 'window_duplicate').length, 10);
  assert.ok(webEvents.every((e) => e.surface === 'hero' && e.source === 'web' && e.eventId));
  assert.ok(webEvents.every((e) => !('address' in e) || e.address === undefined));
  assert.equal((await db.promptCopy.findFirstOrThrow({ where: { slug: 'magnetic-button', stack: 'react', variant: 'full', lang: 'zh' } })).count, 11);
  assert.equal((await db.promptCopy.aggregate({ where: { slug: 'magnetic-button' }, _sum: { count: true } }))._sum.count, 14);
  assert.equal((await db.promptCopy.findFirstOrThrow({ where: { slug: 'magnetic-button', stack: 'react', variant: 'full', lang: 'zh' } })).effectiveCount, 1);

  // 6. MCP prompt usage keeps existing raw/effective rule and writes an event.
  const mcpPost = (fields = {}) => fetch(base + '/internal/mcp-usage', { method: 'POST', headers: { 'content-type': 'application/json', 'x-feelcurve-source': 'mcp' }, body: JSON.stringify({ slug: 'magnetic-button', stack: 'vue', variant: 'compact', lang: 'en', client: 'cursor', address: '192.0.2.5', ...fields }) });
  for (let i = 0; i < 3; i++) assert.equal((await mcpPost()).status, 204);
  assert.equal((await mcpPost({ client: 'unknown' })).status, 204);
  assert.equal((await mcpPost({ prompt: 'private' })).status, 400);
  const mcpEvents = await db.usageEvent.findMany({ where: { source: 'mcp', slug: 'magnetic-button' } });
  assert.equal(mcpEvents.length, 4);
  assert.equal(mcpEvents.filter((e) => e.effective).length, 2);
  assert.equal(mcpEvents.filter((e) => e.client === 'cursor' && e.effective).length, 1);
  const publicUsage = await (await fetch(base + '/effects/usage')).json();
  const effectRows = await (await adminGet('/admin/effects?range=all&source=all&pageSize=100')).json();
  const magnetic = effectRows.rows.find((row) => row.slug === 'magnetic-button');
  assert.ok(magnetic);
  assert.equal(magnetic.webRaw, 14);
  assert.equal(magnetic.webEffective, 1);
  assert.equal(magnetic.mcpRaw, 4 + 4);
  assert.equal(magnetic.mcpEffective, 2 + 2);
  assert.equal(magnetic.totalEffective, publicUsage.counts['magnetic-button']);
  assert.equal(magnetic.favorites, 1);
  assert.equal(magnetic.likes, 1);
  const navRow = effectRows.rows.find((row) => row.slug === 'nav-indicator');
  assert.equal(navRow.webRaw, 5);
  assert.equal(navRow.webEffective, 0);
  assert.ok(navRow.legacy && navRow.legacy.webRaw === 5);

  // 7. MCP telemetry: tool calls, successes, failures and protocol events.
  const telemetry = (events, headers = {}) => fetch(base + '/internal/mcp-events', { method: 'POST', headers: { 'content-type': 'application/json', 'x-feelcurve-source': 'mcp', ...headers }, body: JSON.stringify({ events }) });
  assert.equal((await telemetry([{ kind: 'tool', tool: 'search_effects', client: 'codex', success: true, durationMs: 12 }], { origin: 'https://evil.example' })).status, 403);
  assert.equal((await telemetry([{ kind: 'tool', tool: 'search_effects', client: 'codex', success: true, durationMs: 12, query: 'secret search text' }])).status, 400);
  assert.ok((await db.mcpCallEvent.count()) === 0);
  assert.equal((await telemetry([
    { kind: 'tool', tool: 'search_effects', client: 'codex', success: true, durationMs: 12, resultCount: 0, clientVersion: '1.2.3' },
    { kind: 'tool', tool: 'search_effects', client: 'cursor', success: true, durationMs: 20, resultCount: 12, clientVersion: '0.46.0-beta' },
    { kind: 'tool', tool: 'get_effect', client: 'cursor', success: true, durationMs: 30, slug: 'magnetic-button', resultCount: 999, clientVersion: '0.46.0-beta' },
    { kind: 'tool', tool: 'get_effect_prompt', client: 'claude', success: true, durationMs: 50, slug: 'magnetic-button', stack: 'react', variant: 'full', lang: 'zh', clientVersion: 'bad version!' },
    { kind: 'tool', tool: 'get_effect_prompt', client: 'codex', success: false, errorCategory: 'not_found', durationMs: 5, slug: 'not-a-real-effect', clientVersion: '2.0.0' },
    { kind: 'tool', tool: 'search_effects', client: 'other', success: false, errorCategory: 'invalid_input', durationMs: 1, resultCount: 3 },
    { kind: 'protocol', method: 'initialize', client: 'codex', durationMs: 3, success: true, clientVersion: '0.46.0-test' },
    { kind: 'protocol', method: 'tools_list', client: 'cursor', durationMs: 2, success: false, clientVersion: '9.9.9' },
    { kind: 'tool', tool: 'search_effects', client: 'codex', success: true, durationMs: 8, clientVersion: '1.2.3' },
    { kind: 'tool', tool: 'search_effects', client: 'other', success: true, durationMs: 9, resultCount: 1000001, clientVersion: 'bad version!' },
  ])).status, 202);
  assert.equal((await db.mcpCallEvent.count()), 10);
  const mcpRows = await db.mcpCallEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  const storedSearch = mcpRows.filter((row) => row.tool === 'search_effects');
  assert.deepEqual(storedSearch.filter((row) => row.resultCount !== null).map((row) => row.resultCount).sort((a, b) => a - b), [0, 12]);
  assert.equal(storedSearch.filter((row) => row.resultCount === null).length, 3);
  assert.equal(mcpRows.find((row) => row.tool === 'get_effect').resultCount, null);
  assert.equal(mcpRows.find((row) => row.tool === 'get_effect_prompt' && row.success).clientVersion, null);
  assert.equal(mcpRows.find((row) => row.tool === 'get_effect_prompt' && !row.success).clientVersion, '2.0.0');
  assert.equal(mcpRows.find((row) => row.tool === 'protocol:initialize').clientVersion, '0.46.0-test');
  assert.equal(mcpRows.find((row) => row.tool === 'protocol:tools_list').clientVersion, null);
  const mcpReport = await (await adminGet('/admin/mcp?range=today')).json();
  assert.equal(mcpReport.calls.totalToolCalls, 8);
  assert.equal(mcpReport.calls.successCalls, 6);
  assert.equal(mcpReport.calls.failureCalls, 2);
  assert.equal(mcpReport.calls.searchEffects.calls, 5);
  assert.equal(mcpReport.calls.searchEffects.success, 4);
  assert.equal(mcpReport.calls.searchEffects.failure, 1);
  assert.equal(mcpReport.calls.getEffect.calls, 1);
  assert.equal(mcpReport.calls.getEffect.success, 1);
  assert.equal(mcpReport.calls.getEffectPrompt.calls, 2);
  assert.equal(mcpReport.calls.getEffectPrompt.success, 1);
  assert.equal(mcpReport.calls.getEffectPrompt.failure, 1);
  assert.equal(mcpReport.calls.protocol.initialize, 1);
  assert.equal(mcpReport.calls.protocol.toolsList, 1);
  assert.equal(mcpReport.latency.avgDurationMs > 0, true);
  assert.ok(mcpReport.clients.some((row) => row.client === 'cursor'));
  assert.equal(mcpReport.search.successCalls, 4);
  assert.equal(mcpReport.search.tracked, 2);
  assert.equal(mcpReport.search.untracked, 2);
  assert.equal(mcpReport.search.withResults, 1);
  assert.equal(mcpReport.search.zeroResults, 1);
  assert.equal(mcpReport.search.zeroResultRate, 0.5);
  assert.equal(mcpReport.search.totalResults, 12);
  assert.equal(mcpReport.search.avgResults, 6);
  assert.equal(mcpReport.search.maxResults, 12);
  assert.equal(mcpReport.search.detailCalls, 1);
  assert.equal(mcpReport.search.searchToDetailRate, 0.25);
  assert.deepEqual(mcpReport.clientVersions, [
    { client: 'codex', version: '1.2.3', calls: 2, success: 2, failure: 0, successRate: 1, handshakes: 0 },
    { client: 'cursor', version: '0.46.0-beta', calls: 2, success: 2, failure: 0, successRate: 1, handshakes: 0 },
    { client: 'codex', version: '2.0.0', calls: 1, success: 0, failure: 1, successRate: 0, handshakes: 0 },
    { client: 'codex', version: '0.46.0-test', calls: 0, success: 0, failure: 0, successRate: null, handshakes: 1 },
  ]);
  const todaySeries = mcpReport.series[mcpReport.series.length - 1];
  assert.equal(todaySeries.searchTracked, 2);
  assert.equal(todaySeries.zeroResultSearches, 1);
  assert.equal(mcpReport.recent.some((row) => row.tool === 'search_effects' && row.resultCount === 0 && row.success), true);
  assert.equal(mcpReport.recent.some((row) => row.clientVersion === '0.46.0-beta'), true);
  assert.equal(mcpReport.privacy, undefined);
  assert.equal(mcpReport.latency.scope, 'Completed and failed tool calls with a recorded duration. Protocol calls excluded.');

  // 8. Page views: dedupe eventId, ignore admin/api/mcp and unknown fields, session and heartbeat.
  const visitorId = randomUUID();
  const sessionId = randomUUID();
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';
  const pageview = (body, headers = {}) => fetch(base + '/analytics/pageview', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': UA, ...headers }, body: JSON.stringify({ visitorId, sessionId, width: 1280, ...body }) });
  const firstEvent = { eventId: randomUUID(), path: '/', referrerHost: 'github.com' };
  assert.equal((await pageview(firstEvent)).status, 202);
  assert.equal((await pageview(firstEvent)).status, 202);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/admin/overview' })).status, 202);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/mcp' })).status, 202);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/api/health' })).status, 202);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/', country: 'US' })).status, 400);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/', effective: true })).status, 400);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/effects/magnetic-button', prevPath: '/' })).status, 202);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/effects', prevPath: '/effects/magnetic-button' })).status, 202);
  // A different browser on the same day is a separate UV. A repeat view is another PV but same UV.
  assert.equal((await pageview({ eventId: randomUUID(), path: '/effects', prevPath: '/effects/magnetic-button' })).status, 202);
  assert.equal((await pageview({ eventId: randomUUID(), path: '/effects', prevPath: '/effects/magnetic-button' }, { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' })).status, 202);
  const pvEvents = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  assert.equal(pvEvents.length, 4);
  assert.equal(pvEvents[0].pagePath, '/');
  assert.equal(pvEvents[0].sourceChannel, 'github');
  assert.equal(pvEvents[1].sourceChannel, 'internal');
  assert.equal(pvEvents[1].effectSlug, 'magnetic-button');
  assert.equal(pvEvents[0].deviceType, 'desktop');
  assert.equal(pvEvents[0].browser, 'chrome');
  const beat = (body) => fetch(base + '/analytics/heartbeat', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': UA }, body: JSON.stringify({ sessionId, ...body }) });
  const beatId = randomUUID();
  assert.equal((await beat({ eventId: beatId, path: '/effects', deltaMs: 12000 })).status, 202);
  assert.equal((await beat({ eventId: beatId, path: '/effects', deltaMs: 12000 })).status, 202);
  assert.equal((await beat({ eventId: randomUUID(), path: '/effects', deltaMs: 90000 })).status, 202);
  assert.equal((await beat({ eventId: randomUUID(), path: '/effects', deltaMs: -5 })).status, 400);
  const sessions = await db.visitSession.findMany();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].pageViews, 4);
  assert.equal(sessions[0].entryPath, '/');
  assert.equal(sessions[0].exitPath, '/effects');
  assert.ok(sessions[0].engagedMs > 0 && sessions[0].engagedMs <= 60000);

  // 9. Admin reports render real aggregates and validate query parameters.
  assert.equal((await adminGet('/admin/overview?range=evil')).status, 400);
  assert.equal((await adminGet('/admin/usage?source=evil')).status, 400);
  assert.equal((await adminGet('/admin/effects?sort=drop table')).status, 400);
  assert.equal((await adminGet('/admin/effects?from=2026-12-02&to=2026-12-01')).status, 400);
  assert.equal((await adminGet('/admin/effects/no-such-effect?range=all')).status, 404);
  const trends = await (await adminGet('/admin/trends?range=7d&granularity=day')).json();
  assert.equal(trends.buckets.length, 7);
  assert.ok(trends.buckets.every((b) => ['collected', 'partial', 'uncollected'].includes(b.status)));
  const trendCols = await (await adminGet('/admin/trends?range=today&granularity=hour')).json();
  assert.equal(trendCols.buckets.length, 24);
  const detail = await (await adminGet('/admin/effects/magnetic-button?range=all')).json();
  assert.equal(detail.row.slug, 'magnetic-button');
  assert.equal(detail.row.webRaw, 14);
  assert.ok(detail.recent.length <= 20);
  assert.ok(detail.legacyBreakdown && detail.legacyBreakdown.some((row) => row.raw === 3));
  const usageList = await (await adminGet('/admin/usage?range=all&slug=magnetic-button&source=mcp&pageSize=25')).json();
  assert.equal(usageList.total, 4);
  assert.ok(usageList.rows.every((row) => row.source === 'mcp' && row.slug === 'magnetic-button'));
  assert.equal(usageList.summary.raw, 4);
  assert.equal(usageList.summary.effective, 2);
  const usageEffective = await (await adminGet('/admin/usage?range=all&slug=magnetic-button&source=mcp&effective=true&authenticated=false')).json();
  assert.equal(usageEffective.total, 2);
  assert.deepEqual(usageEffective.summary, { raw: 2, effective: 2, duplicates: 0 });
  const excluded = await (await adminGet('/admin/usage?source=web&effective=false&pageSize=1')).json();
  assert.deepEqual(excluded.summary, { raw: 10, effective: 0, duplicates: 10 });
  assert.equal(excluded.rows.length, 1);
  assert.equal(excluded.rows[0].effective, false);
  const noExcluded = await (await adminGet('/admin/usage?slug=elastic-slider&effective=false')).json();
  assert.deepEqual(noExcluded.summary, { raw: 0, effective: 0, duplicates: 0 });
  const usageBadCountry = await adminGet('/admin/usage?country=usa');
  assert.equal(usageBadCountry.status, 400);
  const pages = await (await adminGet('/admin/pages?range=today')).json();
  const effectsPage = pages.rows.find((row) => row.path === '/effects');
  assert.ok(effectsPage);
  assert.equal(effectsPage.pv, 2);
  assert.equal(effectsPage.uv, 1);
  assert.equal(effectsPage.sessions, 1);
  const homePage = pages.rows.find((row) => row.path === '/');
  assert.ok(homePage);
  assert.equal(homePage.pv, 1);
  assert.ok(homePage.avgEngagedMs === null || typeof homePage.avgEngagedMs === 'number');
  const pageDetail = await (await adminGet('/admin/pages/detail?range=today&path=' + encodeURIComponent('/effects'))).json();
  assert.equal(pageDetail.path, '/effects');
  assert.equal(pageDetail.row.pv, 2);
  assert.ok(pageDetail.series.length === 1);
  assert.equal((await adminGet('/admin/pages/detail?range=today&path=/admin')).status, 400);
  const regions = await (await adminGet('/admin/regions?range=all&source=all')).json();
  assert.ok(regions.countries.some((row) => row.country === 'unknown'));
  const regionSum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
  assert.equal(regions.totals.rawUsage, regionSum(regions.countries, 'rawUsage'));
  assert.equal(regions.totals.webRaw, regionSum(regions.countries, 'webRaw'));
  assert.ok(regions.totals.mcpRaw > 0 && regions.totals.webRaw > 0);
  const regionsMcp = await (await adminGet('/admin/regions?range=all&source=mcp')).json();
  assert.equal(regionsMcp.source, 'mcp');
  assert.equal(regionsMcp.totals.webRaw, 0);
  assert.equal(regionsMcp.totals.webEffective, 0);
  assert.equal(regionsMcp.totals.rawUsage, regionsMcp.totals.mcpRaw);
  assert.equal(regionsMcp.totals.effectiveUsage, regionsMcp.totals.mcpEffective);
  assert.equal(regionsMcp.totals.rawUsage, regions.totals.mcpRaw);
  assert.equal(regionsMcp.totals.pv, regions.totals.pv);
  assert.ok(regionsMcp.countries.every((row) => row.webRaw === 0 && row.webShare === 0));
  const regionsWeb = await (await adminGet('/admin/regions?range=all&source=web')).json();
  assert.equal(regionsWeb.totals.mcpRaw, 0);
  assert.equal(regionsWeb.totals.rawUsage, regionsWeb.totals.webRaw);
  assert.equal(regionsWeb.totals.rawUsage, regions.totals.webRaw);
  const users = await (await adminGet('/admin/users/summary?range=today')).json();
  assert.equal(users.totals.totalUsers, 3);
  assert.equal(users.totals.newToday, 3);
  const stackPrefs = await (await adminGet('/admin/stacks?range=all&source=web')).json();
  assert.equal(stackPrefs.stacks.find((row) => row.stack === 'react').raw, 16);
  const currentStacks = await (await adminGet('/admin/stacks?range=today&source=web')).json();
  assert.equal(currentStacks.stacks.find((row) => row.stack === 'react').raw, 11);
  const onlySearch = await (await adminGet('/admin/mcp/calls?tool=search_effects&success=false')).json();
  assert.equal(onlySearch.total, 1);
  assert.equal(onlySearch.rows[0].tool, 'search_effects');
  assert.equal((await fetch(base + '/admin/mcp/calls')).status, 401);
  assert.equal((await adminGet('/admin/mcp/calls', userCookie)).status, 403);
  const realtime = await (await adminGet('/admin/realtime')).json();
  assert.ok(typeof realtime.activeVisitors5m === 'number');
  const system = await (await adminGet('/admin/system')).json();
  assert.equal(system.counts.usageEvents, 16);
  assert.equal(system.retention.usageDetailDays, 90);
  assert.equal(system.retention.automaticPrune, false);
  assert.equal(system.retention.lastRun, null);
  assert.equal(Object.keys(system.retention.pendingPrune).length, 8);
  assert.equal((await adminGet('/admin/system?invalid=yes')).status, 400);
  assert.equal((await adminGet('/admin/realtime?invalid=yes')).status, 400);
  process.env.ANALYTICS_MAINTENANCE_SCHEDULED = 'true';
  const scheduledSystem = await (await adminGet('/admin/system')).json();
  delete process.env.ANALYTICS_MAINTENANCE_SCHEDULED;
  assert.equal(scheduledSystem.retention.automaticPrune, true);
  assert.match(scheduledSystem.retention.maintenance, /feelcurve-analytics-maintenance\.timer/);

  // 10. CSV exports: UTF-8 BOM, localized headers, filename, no secrets, formula neutralized.
  const exportUsage = await adminGet('/admin/export/usage?range=all&slug=magnetic-button&source=mcp&locale=zh');
  assert.equal(exportUsage.status, 200);
  assert.ok(exportUsage.headers.get('content-type').includes('text/csv'));
  assert.ok(exportUsage.headers.get('content-disposition').includes('feelcurve-usage-'));
  assert.equal(exportUsage.headers.get('x-export-count'), '4');
  const usageBuf = Buffer.from(await exportUsage.arrayBuffer());
  assert.deepEqual([...usageBuf.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  const usageCsv = usageBuf.toString('utf8');
  assert.ok(usageCsv.includes('时间（北京时间）'));
  assert.ok(usageCsv.includes('magnetic-button'));
  assert.ok(usageCsv.includes('首次使用，已计入'));
  assert.ok(usageCsv.includes('5 分钟内重复，未计入'));
  assert.ok(!usageCsv.includes('AdminPass') && !usageCsv.includes('NewAdminPass') && !usageCsv.includes('192.0.2.5'));
  for (const kind of ['effects', 'pages', 'regions', 'mcp', 'stacks']) {
    const response = await adminGet('/admin/export/' + kind + '?range=all&locale=en');
    assert.equal(response.status, 200);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
    assert.ok(bytes.length > 3);
  }
  const mcpCsvResponse = await adminGet('/admin/export/mcp?range=all&locale=zh');
  assert.equal(mcpCsvResponse.status, 200);
  const mcpCsv = Buffer.from(await mcpCsvResponse.arrayBuffer()).toString('utf8');
  assert.ok(mcpCsv.includes('有结果数样本'));
  assert.ok(mcpCsv.includes('客户端版本'));
  assert.ok(mcpCsv.includes('握手次数'));
  assert.ok(mcpCsv.includes('0.46.0-beta'));
  assert.ok(mcpCsv.includes('0.46.0-test'));
  assert.ok(mcpCsv.includes('零结果搜索'));
  assert.equal((await fetch(base + '/admin/export/usage?range=all')).status, 401);
  // Formula injection check on the CSV helper.
  const { csvCell, csvDocument } = require('../dist/admin/csv');
  const formulaCell = csvCell('=HYPERLINK("http://evil")');
  assert.ok(formulaCell.startsWith('"\'=') && formulaCell.includes('""http://evil""'));
  assert.ok(csvCell('+1+1').startsWith("'+"));
  assert.ok(csvDocument(['a'], [[1, 'x']]).startsWith('\uFEFF'));

  // 11. Legacy totals preserved after all writes.
  assert.equal((await db.promptCopy.findFirstOrThrow({ where: { slug: 'nav-indicator' } })).count, 5);
  assert.equal((await db.mcpPromptUse.findFirstOrThrow({ where: { slug: 'magnetic-button', stack: 'react', client: 'codex' } })).count, 4);

  // 12. Beijing calendar helpers and public address filtering.
  const time = require('../dist/analytics/time');
  assert.equal(time.dayString(time.beijingDay(Date.parse('2026-12-28T15:59:59.999Z'))), '2026-12-28');
  assert.equal(time.dayString(time.beijingDay(Date.parse('2026-12-28T16:00:00.000Z'))), '2026-12-29');
  assert.equal(time.formatBeijing('2026-12-28T16:00:00.000Z'), '2026-12-29 00:00:00');
  const geo = require('../dist/analytics/geo');
  assert.equal(geo.normalizePublicAddress('192.168.1.10'), null);
  assert.equal(geo.normalizePublicAddress('127.0.0.1'), null);
  assert.equal(geo.normalizePublicAddress('10.0.0.5'), null);
  assert.equal(geo.normalizePublicAddress('::1'), null);
  assert.equal(geo.normalizePublicAddress('2001:db8::1'), null);
  assert.equal(geo.normalizePublicAddress('not-an-ip'), null);
  assert.equal(geo.normalizePublicAddress('8.8.8.8'), '8.8.8.8');
  assert.equal(geo.normalizePublicAddress('::ffff:8.8.8.8'), '8.8.8.8');
  const ua = require('../dist/analytics/ua');
  assert.equal(ua.channelForHost('github.com'), 'github');
  assert.equal(ua.channelForHost('www.google.com'), 'google');
  assert.equal(ua.channelForHost('example.org'), 'external');
  assert.equal(ua.channelForHost('feelcurve.com'), 'internal');
  assert.equal(ua.channelForHost('evil.com/path?token=1'), 'other');
  assert.equal(ua.classifyBrowser(UA), 'chrome');
  assert.equal(ua.classifyOs(UA), 'windows');
  assert.equal(ua.classifyDevice(UA, 1280), 'desktop');
  assert.equal(ua.isAutomated('Mozilla/5.0 (compatible; Googlebot/2.1)'), true);

  // 13. Keep the time of registration and distinguish a partial hour from future hours.
  const today = time.beijingDay();
  const yesterday = today - 1;
  const instant = (day, hour) => new Date(time.dayStartUtc(day).getTime() + hour * 3600000 + 500);
  for (const hour of [2, 13, 20]) {
    await db.user.create({ data: { email: 'hour' + hour + '@example.invalid', createdAt: instant(yesterday, hour) } });
  }
  const { AdminService } = require('../dist/admin/admin.service');
  const service = new AdminService(db);
  const registered = await service.trends({ range: 'yesterday' });
  assert.deepEqual(registered.buckets.flatMap((b, i) => b.newUsers ? [i, b.newUsers] : []), [2, 1, 13, 1, 20, 1]);
  const now = instant(today, 17).getTime();
  t.mock.method(Date, 'now', () => now);
  const { resolveRange } = require('../dist/admin/range');
  const clamped = resolveRange({ from: time.dayString(yesterday), to: time.dayString(today + 3) });
  assert.equal(clamped.days, 2);
  assert.equal(clamped.prevToDay - clamped.prevFromDay + 1, 2);
  await db.pageViewEvent.updateMany({ data: { occurredAt: instant(today, 9) } });
  const hourly = await service.trends({ range: 'today' });
  assert.equal(hourly.buckets[17].status, 'partial');
  assert.ok(hourly.buckets.slice(18).every((b) => b.status === 'uncollected'));
  await db.visitSession.updateMany({ data: { lastActivityAt: new Date(now - 1000) } });
  assert.equal((await service.realtime()).activeVisitors5m, 1);

  // 14. A full archived period contributes additive counts once, even before
  // deletion finishes. Never compare daily UV sums with a range-wide UV.
  const lastOldDay = today - 90;
  const summaries = Array.from({ length: 90 }, (_, i) => lastOldDay - i).flatMap((day) => [
    { day, scope: 'rollup', metric: 'done', value: 1 },
    { day, scope: 'overview', metric: 'complete', value: 1 },
    { day, scope: 'overview', metric: 'mcpRaw', value: 2 },
    { day, scope: 'overview', metric: 'mcpEffective', value: 1 },
    { day, scope: 'traffic', metric: 'pv', value: 1 },
    { day, scope: 'usage', metric: 'rawCopies', value: 3 },
    { day, scope: 'usage', metric: 'effectiveCopies', value: 1 },
  ]);
  await db.dailyMetric.createMany({ data: summaries });
  const previousPeriod = async () => (await service.overview({ range: '90d' })).previous;
  const before = await previousPeriod();
  assert.deepEqual([before.pv, before.uv, before.mcpRaw, before.rawUsage, before.effectiveUsage], [90, null, 180, 450, 180]);
  await db.pageViewEvent.create({ data: {
    day: lastOldDay, occurredAt: instant(lastOldDay, 2), visitorMarker: 'older', sessionId: 'older',
    pagePath: '/', pageType: 'home', sourceChannel: 'direct', eventId: randomUUID(),
  } });
  await db.usageEvent.create({ data: {
    day: lastOldDay, occurredAt: instant(lastOldDay, 3), source: 'mcp', slug: 'nav-indicator', stack: 'vue',
    lang: 'zh', variant: 'compact', effective: true, dedupReason: 'first_use', eventId: randomUUID(),
  } });
  assert.deepEqual(await previousPeriod(), before);
  const day = time.dayString(lastOldDay);
  const saved = await service.trends({ from: day, to: day, granularity: 'day' });
  assert.deepEqual([saved.buckets[0].pv, saved.buckets[0].rawUsage, saved.buckets[0].effectiveUsage], [1, 5, 2]);
  await db.dailyMetric.deleteMany({ where: { day: lastOldDay - 1, scope: 'overview' } });
  assert.equal((await previousPeriod()).effectiveUsage, null);
  assert.equal((await previousPeriod()).pv, 90);
  await db.dailyMetric.deleteMany({ where: { day: lastOldDay - 1, scope: 'rollup' } });
  assert.equal((await previousPeriod()).pv, null);
});
