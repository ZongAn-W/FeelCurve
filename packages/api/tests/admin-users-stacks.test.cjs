const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { AdminService } = require('../dist/admin/admin.service');
const { ExportsService } = require('../dist/admin/exports.service');
const { beijingDay, dayStartUtc } = require('../dist/analytics/time');

test('stack reports and CSV share dimensional filters and cumulative totals; registration comparisons use Beijing days', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'fc-user-report-'));
  const db = new PrismaClient({ datasourceUrl: 'file:' + join(directory, 'report.db') });
  t.after(async () => {
    await db.$disconnect();
    rmSync(directory, { recursive: true, force: true });
  });
  const admin = new AdminService(db);
  const exports = new ExportsService(db);
  const now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const today = beijingDay();
  const midnight = dayStartUtc(today).getTime();
  // Minimal schema deliberately excludes personal fields, including passwords.
  for (const statement of [
    'CREATE TABLE User (id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))), createdAt DATETIME, githubId TEXT)',
    'CREATE TABLE EffectFavorite (createdAt DATETIME)',
    'CREATE TABLE EffectLike (createdAt DATETIME)',
    'CREATE TABLE DailyMetric (day INTEGER NOT NULL, scope TEXT NOT NULL, dim1 TEXT NOT NULL DEFAULT \'\', dim2 TEXT NOT NULL DEFAULT \'\', dim3 TEXT NOT NULL DEFAULT \'\', dim4 TEXT NOT NULL DEFAULT \'\', metric TEXT NOT NULL, value DECIMAL NOT NULL, PRIMARY KEY (day, scope, dim1, dim2, dim3, dim4, metric))',
    'CREATE TABLE PageViewEvent (id TEXT PRIMARY KEY, occurredAt DATETIME)',
    'CREATE TABLE McpCallEvent (id TEXT PRIMARY KEY, occurredAt DATETIME)',
    'CREATE TABLE UsageEvent (id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))), occurredAt DATETIME, day INTEGER, slug TEXT, source TEXT, stack TEXT, variant TEXT, lang TEXT, effective BOOLEAN, authenticated BOOLEAN, actorMarker TEXT)',
    'CREATE TABLE PromptCopy (slug TEXT, stack TEXT, variant TEXT, lang TEXT, count INTEGER, effectiveCount INTEGER)',
    'CREATE TABLE McpPromptUse (slug TEXT, stack TEXT, variant TEXT, lang TEXT, count INTEGER, effectiveCount INTEGER, client TEXT)',
  ]) await db.$executeRawUnsafe(statement);
  await db.$executeRaw`INSERT INTO User (createdAt, githubId) VALUES (${midnight - 1}, NULL), (${midnight}, 'github'), (${midnight + 1}, NULL)`;
  await db.$executeRaw`INSERT INTO EffectFavorite VALUES (${midnight}), (${midnight - 1})`;
  await db.$executeRaw`INSERT INTO EffectLike VALUES (datetime(${midnight / 1000}, 'unixepoch'))`;
  await db.$executeRaw`INSERT INTO UsageEvent (occurredAt, day, slug, source, stack, variant, lang, effective, authenticated, actorMarker) VALUES
    (${midnight}, ${today}, 'nav-indicator', 'mcp', 'vue', 'compact', 'en', 1, 0, NULL),
    (${midnight}, ${today}, 'nav-indicator', 'mcp', 'vue', 'compact', 'en', 0, 0, NULL),
    (${midnight}, ${today}, 'nav-indicator', 'mcp', 'react', 'full', 'zh', 1, 0, NULL),
    (${midnight}, ${today}, 'magnetic-button', 'mcp', 'vue', 'full', 'zh', 1, 0, NULL),
    (${midnight}, ${today}, 'nav-indicator', 'web', 'vue', 'retrofit', 'zh', 1, 1, 'account'),
    (${midnight}, ${today}, 'nav-indicator', 'web', 'react', 'full', 'zh', 1, 1, 'account'),
    (${midnight - 1}, ${today - 1}, 'nav-indicator', 'mcp', 'vue', 'full', 'en', 1, 0, NULL)`;
  await db.$executeRaw`INSERT INTO PromptCopy VALUES
    ('nav-indicator', 'vue', 'retrofit', 'zh', 8, 2), ('nav-indicator', 'react', 'full', 'zh', 1, 1)`;
  await db.$executeRaw`INSERT INTO McpPromptUse VALUES
    ('nav-indicator', 'vue', 'compact', 'en', 6, 4, 'codex'),
    ('nav-indicator', 'vue', 'compact', 'en', 2, 1, 'cursor'),
    ('nav-indicator', 'vue', 'full', 'en', 1, 1, 'cursor'),
    ('nav-indicator', 'react', 'full', 'zh', 1, 1, 'cursor'),
    ('magnetic-button', 'vue', 'full', 'zh', 1, 1, 'cursor')`;

  const filters = { source: 'mcp', stack: 'vue', slug: 'nav-indicator' };
  const detail = await admin.stacks({ range: 'today', ...filters });
  assert.deepEqual(detail.combos, [{ source: 'mcp', stack: 'vue', variant: 'compact', lang: 'en', raw: 2, effective: 1 }]);
  assert.deepEqual(detail.variants, [{ variant: 'compact', raw: 2, effective: 1 }]);
  assert.deepEqual(detail.langs, [{ lang: 'en', raw: 2, effective: 1 }]);
  assert.equal(detail.stacks[0].mcpRaw, 2);
  assert.equal(detail.stacks[0].webRaw, 0);
  const historical = await admin.stacks({ range: 'all', ...filters });
  assert.deepEqual(historical.combos.map(({ variant, raw, effective }) => [variant, raw, effective]),
    [['compact', 8, 5], ['full', 1, 1]]);
  const all = await admin.stacks({ range: 'all', stack: 'vue' });
  assert.deepEqual(all.stacks, [
    { stack: 'vue', raw: 18, effective: 9, webRaw: 8, webEffective: 2, mcpRaw: 10, mcpEffective: 7 },
  ]);
  for (const query of [
    { range: 'today', ...filters }, { range: 'all', ...filters },
    { range: 'all' }, { range: 'all', source: 'web', stack: 'vue' }, { range: 'today', stack: 'gsap' },
  ]) {
    const { combos } = await admin.stacks(query);
    const result = await exports.stacksCsv({ ...query, locale: 'en' });
    assert.equal(result.count, combos.length);
    assert.deepEqual(result.csv.trim().split('\r\n').slice(1), combos.map((row) =>
      [row.source, row.stack, row.variant, row.lang, row.raw, row.effective].join(',')));
  }
  for (const query of [{ stack: 'bad' }, { slug: 'absent-effect' }, { source: 'unknown' }, { extra: '1' }]) {
    await assert.rejects(admin.stacks(query), { status: 400 });
    await assert.rejects(exports.stacksCsv(query), { status: 400 });
  }
  const { totals, series, usageByAuth, webUsageByAuth } = await admin.usersSummary({ range: 'today' });
  assert.deepEqual([totals.totalUsers, totals.rangeNewUsers, totals.prevRangeNewUsers], [3, 2, 1]);
  assert.deepEqual([totals.newToday, totals.new7d, totals.new30d, totals.github, totals.emailOnly], [2, 3, 3, 1, 2]);
  assert.deepEqual([totals.favorites, totals.likes], [2, 1]);
  assert.equal(series[0].activeUsers, 1);
  assert.equal(series[0].newUsers, 2);
  assert.equal(series[0].favoritesAdded, 1);
  assert.equal(series[0].likesAdded, 1);
  assert.equal(usageByAuth.guest.raw, 4);
  assert.equal(webUsageByAuth.guest.raw, 0);
  assert.equal(webUsageByAuth.authenticated.raw, 2);
});
