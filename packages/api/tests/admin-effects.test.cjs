const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { EffectsService } = require('../dist/admin/effects.service');
const { ExportsService } = require('../dist/admin/exports.service');
const { beijingDay, dayStartUtc } = require('../dist/analytics/time');
const { liveSlugs } = require('../dist/copies/catalog');

test('effect search, rankings, drill-down, and CSV use the same catalog and source', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'fc-effects-report-'));
  const db = new PrismaClient({ datasourceUrl: 'file:' + join(directory, 'effects.db') });
  t.after(async () => {
    await db.$disconnect();
    rmSync(directory, { recursive: true, force: true });
  });
  await db.$executeRawUnsafe('CREATE TABLE User (id TEXT PRIMARY KEY)');
  await db.$executeRawUnsafe('CREATE TABLE EffectFavorite (slug TEXT)');
  await db.$executeRawUnsafe('CREATE TABLE EffectLike (slug TEXT)');
  for (const migration of ['20261227_prompt_copy', '20261228_daily_copies', '20261228_mcp_usage', '20261228_admin_analytics', '20261230_growth_analytics']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', migration + '.sql'), 'utf8').replace(/^\s*--.*$/gm, '');
    for (const statement of sql.split(';').map((s) => s.trim()).filter(Boolean)) await db.$executeRawUnsafe(statement);
  }
  const service = new EffectsService(db);
  const csv = new ExportsService(db, null, service);
  const day = beijingDay() - 1;
  const slug = 'magnetic-button';
  const at = (d, hour) => new Date(dayStartUtc(d).getTime() + hour * 3_600_000);
  const web = { slug, stack: 'react', variant: 'full', lang: 'zh' };
  const mcp = { slug, stack: 'vue', variant: 'compact', lang: 'en', client: 'cursor' };
  await db.usageEvent.createMany({ data: [
    ...[11, 12, 13].map((hour) => ({ ...web, source: 'web', day, country: 'CN', effective: true,
      occurredAt: at(day, hour), eventId: 'web' + hour, dedupReason: 'first_use' })),
    { ...mcp, source: 'mcp', day, country: 'US', effective: true, occurredAt: at(day, 5), eventId: 'fetch', dedupReason: 'first_use' },
    { ...mcp, source: 'mcp', day: day + 1, effective: false, occurredAt: at(day + 1, 0), eventId: 'later', dedupReason: 'window_duplicate' },
  ] });
  await db.promptCopy.create({ data: { ...web, count: 7, effectiveCount: 6 } });
  await db.mcpPromptUse.create({ data: { ...mcp, count: 10, effectiveCount: 7 } });
  for (const [effectSlug, count] of [[slug, 10], ['nav-indicator', 9], ['jelly-toggle', 20]]) {
    await db.pageViewEvent.createMany({ data: Array.from({ length: count }, (_, i) => ({
      day, occurredAt: at(day, 4), pagePath: '/effects/' + effectSlug, pageType: 'effect', effectSlug,
      visitorMarker: 'visitor' + i, sessionId: 'session' + i, eventId: effectSlug + i, sourceChannel: 'direct',
    })) });
  }

  for (const catalog of [Array.from(liveSlugs), Array.from(liveSlugs).slice(1)]) {
    const filters = { range: 'yesterday', slugs: catalog.join(','), sort: 'slug', order: 'asc' };
    const list = await service.list({ ...filters, pageSize: '25', page: '2' });
    const exported = await service.exportRows(filters);
    assert.equal(list.total, catalog.length);
    assert.deepEqual(list.rows, exported.rows.slice(25, 50));
    assert.equal((await csv.effectsCsv(filters)).count, list.total);
  }
  assert.equal((await service.list({ slugs: 'none' })).total, 0);
  await assert.rejects(service.list({ slugs: 'invalid slug' }), { status: 400 });
  await assert.rejects(service.exportRows({ slugs: Array.from(liveSlugs).join(',') + ',extra' }), { status: 400 });
  await assert.rejects(service.detail(slug, { source: 'invalid' }), { status: 400 });

  const filters = { range: 'yesterday', source: 'mcp' };
  const list = await service.list(filters);
  assert.equal(list.total, 1);
  const row = list.rows[0];
  assert.deepEqual([row.webRaw, row.webEffective, row.webConversion, row.mcpRaw, row.growth], [0, 0, null, 1, 1]);
  assert.equal(row.lastUsedAt, at(day, 5).toISOString());
  assert.deepEqual(list.rankings.most_web, []);
  assert.deepEqual(list.rankings.highest_conversion, []);
  assert.deepEqual(list.rankings.fastest_growth, [{ slug, value: 1 }]);
  assert.deepEqual((await service.exportRows(filters)).rows, list.rows);
  const detail = await service.detail(slug, filters);
  assert.deepEqual(detail.row, row);
  assert.equal(detail.series[0].webRaw, 0);
  assert.deepEqual(detail.recent.map((event) => event.source), ['mcp']);
  assert.deepEqual(detail.countries.map((event) => event.country), ['US']);
  assert.deepEqual(detail.stacks.map((item) => item.stack), ['vue']);
  assert.equal(detail.hourly[5].effective, 1);
  assert.equal(detail.hourly[11].raw, 0);
  const allTime = await service.detail(slug, { range: 'all', source: 'mcp' });
  assert.equal(allTime.row.totalRaw, 10);
  assert.equal(allTime.row.legacy.webRaw, 0);
  assert.equal(allTime.legacyBreakdown.length, 1);
  assert.equal(allTime.legacyBreakdown[0].source, 'mcp');
  assert.equal(allTime.series.length, 2);

  const full = await service.list({ range: 'all' });
  assert.equal(full.rows.find((item) => item.slug === 'nav-indicator').webConversion, null);
  assert.equal(full.rows.find((item) => item.slug === slug).webConversion, 0.3);
  assert.deepEqual(full.rankings.high_views_low_usage[0], { slug: 'jelly-toggle', value: 0 });
  const webOnly = (await service.list({ range: 'yesterday', source: 'web' })).rows[0];
  assert.deepEqual([webOnly.growth, webOnly.mcpEffective, webOnly.webConversion], [3, 0, 0.3]);
  assert.equal(webOnly.lastUsedAt, at(day, 13).toISOString());
});
