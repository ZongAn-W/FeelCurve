const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { mkdtempSync, readFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { AnalyticsService } = require('../dist/analytics/analytics.service');
const { beijingDay, dayStartUtc, dayString } = require('../dist/analytics/time');
const { AdminService } = require('../dist/admin/admin.service');
const { ContentService } = require('../dist/admin/content.service');
const { ExportsService } = require('../dist/admin/exports.service');

async function fixture(t) {
  const file = join(mkdtempSync(join(tmpdir(), 'fc-admin-pages-')), 'pages.db');
  const db = new PrismaClient({ datasourceUrl: 'file:' + file });
  t.after(() => db.$disconnect());
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT PRIMARY KEY, "createdAt" DATETIME NOT NULL)');
  for (const name of ['20261228_admin_analytics.sql', '20261230_growth_analytics.sql', '20261230_mcp_search_telemetry.sql']) {
    const migration = readFileSync(join(__dirname, '../prisma/changes', name), 'utf8');
    for (const sql of migration.replace(/^--.*$/gm, '').split(';')) {
      if (sql.trim()) await db.$executeRawUnsafe(sql);
    }
  }
  const admin = new AdminService(db);
  return { db, content: new ContentService(db, admin) };
}

test('page views and heartbeats use the visit after an idle tab starts a second session', async (t) => {
  const { db, content } = await fixture(t);
  const service = new AnalyticsService(db, { get: () => undefined }, { lookup: () => ({}) });
  const context = { address: '127.0.0.1', userAgent: 'Mozilla/5.0 Chrome/131.0' };
  const tab = { sessionId: randomUUID(), visitorId: randomUUID() };
  const visit = (path, prevPath) => service.recordPageview({ ...tab, path, prevPath, eventId: randomUUID() }, context);
  const beat = (path) => service.heartbeat({ sessionId: tab.sessionId, path, eventId: randomUUID(), deltaMs: 5000 }, context);
  let clock = dayStartUtc(beijingDay()).getTime() + 3600000;
  t.mock.method(Date, 'now', () => clock);
  await visit('/');
  await beat('/');
  clock += 31 * 60_000;
  await visit('/', '/effects');
  await beat('/');
  const visits = await db.visitSession.findMany({ orderBy: { startedAt: 'asc' } });
  const events = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  assert.equal(visits.length, 2);
  assert.deepEqual(events.map(e => e.sessionId), visits.map(s => s.id));
  assert.deepEqual(events.map(e => e.engagedMs), [5000, 5000]);
  assert.equal(events[1].prevPath, null);
  const { row } = await content.pageDetail({ range: 'today', path: '/' });
  assert.deepEqual([row.sessions, row.entries, row.exits, row.uv], [2, 2, 2, 1]);
  // During an upgrade a still-active visit can have a legacy page record.
  await db.pageViewEvent.updateMany({ data: { sessionId: visits[1].sessionMarker } });
  await beat('/');
  await beat('/missing');
  assert.equal((await db.pageViewEvent.findUniqueOrThrow({ where: { id: events[1].id } })).engagedMs, 10000);
  assert.equal((await db.visitSession.findUniqueOrThrow({ where: { id: visits[1].id } })).engagedMs, 10000);
  clock += 60_000;
  await visit('/effects', '/');
  const legacy = await content.pageDetail({ range: 'today', path: '/' });
  assert.equal(legacy.row.sessions, 2);
  assert.deepEqual(legacy.nextPages, [{ key: '/effects', pv: 1 }]);
});

test('cross-midnight visits attribute exits to the last browsed page and day in pages, detail and CSV', async (t) => {
  const { db, content } = await fixture(t);
  const service = new AnalyticsService(db, { get: () => undefined }, { lookup: () => ({}) });
  const context = { address: '127.0.0.1', userAgent: 'Mozilla/5.0 Chrome/131.0' };
  const tab = { sessionId: randomUUID(), visitorId: randomUUID() };
  const dayOne = beijingDay();
  const dayTwo = dayOne + 1;
  let clock = dayStartUtc(dayOne).getTime() + 23 * 3600_000 + 58 * 60_000;
  t.mock.method(Date, 'now', () => clock);
  await service.recordPageview({ ...tab, path: '/a', eventId: randomUUID() }, context);
  clock = dayStartUtc(dayTwo).getTime() + 3 * 60_000;
  await service.recordPageview({ ...tab, path: '/b', prevPath: '/a', eventId: randomUUID() }, context);
  clock += 60_000;
  const dateQuery = (day) => ({ from: dayString(day), to: dayString(day) });
  const firstDay = dateQuery(dayOne);
  const secondDay = dateQuery(dayTwo);
  const combined = { from: dayString(dayOne), to: dayString(dayTwo) };

  const sessions = await db.visitSession.findMany();
  assert.equal(sessions.length, 1);
  assert.deepEqual([sessions[0].day, sessions[0].entryPath, sessions[0].exitPath, sessions[0].pageViews], [dayOne, '/a', '/b', 2]);
  const events = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  assert.deepEqual(events.map((event) => [event.day, event.pagePath]), [[dayOne, '/a'], [dayTwo, '/b']]);

  const pageRows = async (query) => (await content.pages({ ...query, pageSize: 100 })).rows;
  const first = await pageRows(firstDay);
  assert.deepEqual(first.map((row) => [row.path, row.pv, row.entries, row.exits, row.sessions]), [['/a', 1, 1, 0, 1]]);
  const second = await pageRows(secondDay);
  assert.deepEqual(second.map((row) => [row.path, row.pv, row.entries, row.exits, row.sessions]), [['/b', 1, 0, 1, 1]]);
  const both = await pageRows(combined);
  assert.deepEqual(both.map((row) => [row.path, row.pv, row.entries, row.exits, row.sessions]), [
    ['/a', 1, 1, 0, 1], ['/b', 1, 0, 1, 1],
  ]);
  assert.equal(new Set(events.map((event) => event.sessionId)).size, 1);
  assert.equal(both.reduce((total, row) => total + row.exits, 0), 1);

  const detailA = await content.pageDetail({ ...firstDay, path: '/a' });
  assert.deepEqual([detailA.row.entries, detailA.row.exits, detailA.row.sessions], [1, 0, 1]);
  const detailB = await content.pageDetail({ ...secondDay, path: '/b' });
  assert.deepEqual([detailB.row.entries, detailB.row.exits, detailB.row.sessions], [0, 1, 1]);
  const detailABoth = await content.pageDetail({ ...combined, path: '/a' });
  const detailBBoth = await content.pageDetail({ ...combined, path: '/b' });
  assert.deepEqual(
    [detailABoth.row.entries, detailABoth.row.exits, detailBBoth.row.entries, detailBBoth.row.exits],
    [1, 0, 0, 1],
  );

  const exporter = new ExportsService(db, null, null, content, null);
  const csvRows = async (query) => {
    const output = await exporter.pagesCsv({ ...query, locale: 'en' });
    return output.csv.replace(/^\uFEFF/, '').split('\r\n').slice(1).filter(Boolean).map((line) => line.split(','));
  };
  const firstCsv = await csvRows(firstDay);
  assert.deepEqual(firstCsv.map((row) => [row[0], row[8], row[9]]), [['/a', '1', '0']]);
  const secondCsv = await csvRows(secondDay);
  assert.deepEqual(secondCsv.map((row) => [row[0], row[8], row[9]]), [['/b', '0', '1']]);
  const bothCsv = await csvRows(combined);
  assert.deepEqual(bothCsv.map((row) => [row[0], row[8], row[9]]), [['/a', '1', '0'], ['/b', '0', '1']]);
});

test('a heartbeat after midnight keeps the exit on the last browsed page and day', async (t) => {
  const { db, content } = await fixture(t);
  const service = new AnalyticsService(db, { get: () => undefined }, { lookup: () => ({}) });
  const context = { address: '127.0.0.1', userAgent: 'Mozilla/5.0 Chrome/131.0' };
  const tab = { sessionId: randomUUID(), visitorId: randomUUID() };
  const dayOne = beijingDay();
  const dayTwo = dayOne + 1;
  let clock = dayStartUtc(dayOne).getTime() + 23 * 3600_000 + 58 * 60_000;
  t.mock.method(Date, 'now', () => clock);
  await service.recordPageview({ ...tab, path: '/a', eventId: randomUUID() }, context);
  clock = dayStartUtc(dayTwo).getTime() + 5 * 60_000;
  await service.heartbeat({ sessionId: tab.sessionId, path: '/a', eventId: randomUUID(), deltaMs: 5000 }, context);
  clock += 60_000;
  await service.heartbeat({ sessionId: tab.sessionId, path: '/a', eventId: randomUUID(), deltaMs: 5000 }, context);
  clock += 60_000;
  const dateQuery = (day) => ({ from: dayString(day), to: dayString(day) });
  const firstDay = dateQuery(dayOne);
  const secondDay = dateQuery(dayTwo);
  const combined = { from: dayString(dayOne), to: dayString(dayTwo) };

  const sessions = await db.visitSession.findMany();
  assert.equal(sessions.length, 1);
  assert.deepEqual([sessions[0].day, sessions[0].entryPath, sessions[0].exitPath], [dayOne, '/a', '/a']);
  assert.equal(beijingDay(sessions[0].lastActivityAt.getTime()), dayTwo);
  const events = await db.pageViewEvent.findMany();
  assert.equal(events.length, 1);
  assert.deepEqual([events[0].day, events[0].pagePath, events[0].engagedMs], [dayOne, '/a', 10000]);

  const first = await content.pages({ ...firstDay, pageSize: 100 });
  assert.deepEqual(first.rows.map((row) => [row.path, row.pv, row.entries, row.exits, row.sessions]), [['/a', 1, 1, 1, 1]]);
  const second = await content.pages({ ...secondDay, pageSize: 100 });
  assert.deepEqual(second.rows, []);
  const both = await content.pageDetail({ ...combined, path: '/a' });
  assert.deepEqual([both.row.pv, both.row.entries, both.row.exits, both.row.sessions], [1, 1, 1, 1]);

  const exporter = new ExportsService(db, null, null, content, null);
  const output = await exporter.pagesCsv({ ...firstDay, locale: 'en' });
  const csv = output.csv.replace(/^\uFEFF/, '').split('\r\n').slice(1).filter(Boolean).map((line) => line.split(','));
  assert.deepEqual(csv.map((row) => [row[0], row[8], row[9]]), [['/a', '1', '1']]);
});

test('page type and transitions stay in range, copies use a minimum sample and regions retain source totals', async (t) => {
  const { db, content } = await fixture(t);
  const today = beijingDay();
  const slug = 'magnetic-button';
  const path = '/effects/' + slug;
  const view = (day, pagePath, pageType, offset, visitorMarker = 'v') => ({
    pagePath, pageType, day, visitorMarker, sessionId: 'tab-' + visitorMarker, eventId: randomUUID(),
    sourceChannel: 'direct', country: 'CN', region: 'Hubei',
    occurredAt: new Date(dayStartUtc(day).getTime() + offset),
  });
  await db.pageViewEvent.createMany({ data: [
    view(today - 1, path, 'not_found', 1),
    view(today - 1, '/yesterday', 'page', 2),
    view(today, path, 'effect', 1),
    view(today, '/today', 'page', 2),
  ] });
  const usage = (source, effective) => ({
    day: today, slug, source, effective, eventId: randomUUID(), stack: 'react', variant: 'full', lang: 'zh',
    country: 'CN', region: 'Hubei', dedupReason: effective ? 'first_use' : 'window_duplicate',
  });
  await db.usageEvent.createMany({ data: [usage('web', true), usage('web', false), usage('mcp', true)] });
  const report = await content.pageDetail({ path, range: 'today' });
  assert.equal(report.row.pageType, 'effect');
  assert.deepEqual(report.nextPages, [{ key: '/today', pv: 1 }]);
  assert.equal(report.row.webCopies, 2);
  assert.equal(report.row.conversion, null);
  assert.equal(report.relatedUsage.effective, 1);
  assert.equal((await content.pageDetail({ path, range: 'yesterday' })).row.pageType, 'not_found');
  assert.equal((await content.pageDetail({ path, range: '7d' })).row.pageType, 'effect');
  await db.pageViewEvent.createMany({ data: Array.from({ length: 9 }, (_, i) => view(today, path, 'effect', 3, 'extra-' + i)) });
  const eligible = await content.pageDetail({ path, range: 'today' });
  assert.equal(eligible.row.conversion, 0.2);
  const { rows } = await content.exportPageRows({ range: 'today', pageType: 'effect' });
  assert.deepEqual(rows, [eligible.row]);
  const exporter = new ExportsService(db, null, null, content, null);
  const pageCsv = await exporter.pagesCsv({ range: 'today', pageType: 'effect', locale: 'en' });
  assert.equal(pageCsv.csv.split('\r\n')[1].split(',')[11], '0.20');
  const regions = await content.regions({ range: 'today' });
  const [province] = regions.chinaProvinces;
  assert.deepEqual([province.webEffective, province.mcpEffective, province.effectiveUsage], [1, 1, 2]);
  const regionCsv = await exporter.regionsCsv({ range: 'today', locale: 'en' });
  const provinceCsv = regionCsv.csv.split('\r\n').find(line => line.startsWith('China province,CN,Hubei,'));
  assert.deepEqual(provinceCsv.split(',').slice(5, 11), ['3', '2', '2', '1', '1', '1']);
  const web = await content.regions({ range: 'today', source: 'web' });
  assert.equal(web.chinaProvinces[0].mcpEffective, 0);
  const pages = await content.regions({ range: 'today', source: 'pageview' });
  assert.equal(pages.totals.pv, regions.totals.pv);
  assert.equal(pages.totals.rawUsage, 0);
  assert.deepEqual(pages.chinaProvinces[0].topEffects, []);
});
