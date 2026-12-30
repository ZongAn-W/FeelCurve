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

async function fixture(t) {
  const file = join(mkdtempSync(join(tmpdir(), 'fc-analytics-recovery-')), 'recovery.db');
  const db = new PrismaClient({ datasourceUrl: 'file:' + file });
  t.after(() => db.$disconnect());
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT PRIMARY KEY, "createdAt" DATETIME NOT NULL)');
  await db.$executeRawUnsafe('CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE)');
  await db.$executeRawUnsafe('CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE)');
  for (const name of [
    '20261227_prompt_copy.sql', '20261228_daily_copies.sql', '20261229_copy_window.sql',
    '20261228_mcp_usage.sql', '20261229_email_codes.sql',
    '20261228_admin_analytics.sql', '20261230_growth_analytics.sql', '20261230_mcp_search_telemetry.sql',
  ]) {
    const migration = readFileSync(join(__dirname, '../prisma/changes', name), 'utf8');
    for (const sql of migration.replace(/^--.*$/gm, '').split(';')) {
      if (sql.trim()) await db.$executeRawUnsafe(sql);
    }
  }
  const admin = new AdminService(db);
  const service = new AnalyticsService(db, { get: () => undefined }, { lookup: () => ({}) });
  return { db, admin, content: new ContentService(db, admin), service };
}

const context = { address: '127.0.0.1', userAgent: 'Mozilla/5.0 Chrome/131.0', acceptLanguage: 'zh-CN' };

test('an idle tab recovers into a new session on the heartbeat path and adds one attributed page view', async (t) => {
  const { db, admin, content, service } = await fixture(t);
  const day = beijingDay();
  let clock = dayStartUtc(day).getTime() + 3600_000;
  t.mock.method(Date, 'now', () => clock);
  const path = '/effects/magnetic-button';
  const tab = { sessionId: randomUUID(), visitorId: randomUUID() };
  await service.recordPageview({
    ...tab, path, eventId: randomUUID(), locale: 'zh', referrerHost: 'www.google.com',
    utmSource: 'newsletter', utmMedium: 'email', utmCampaign: 'launch',
  }, context);
  clock += 5000;
  const firstBeatAt = clock;
  await service.heartbeat({ sessionId: tab.sessionId, path, eventId: randomUUID(), deltaMs: 5000 }, context);
  clock += 31 * 60_000;
  const recoveredAt = clock;
  const beatId = randomUUID();
  const response = await service.heartbeat({ sessionId: tab.sessionId, path, eventId: beatId, deltaMs: 15_000 }, context);
  assert.deepEqual(response, { ok: true });

  const visits = await db.visitSession.findMany({ orderBy: { startedAt: 'asc' } });
  const events = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  assert.equal(visits.length, 2);
  assert.equal(events.length, 2);
  assert.deepEqual(events.map((event) => event.sessionId), visits.map((visit) => visit.id));
  const [oldVisit, newVisit] = visits;
  assert.deepEqual([oldVisit.engagedMs, oldVisit.exitPath, oldVisit.day], [5000, path, day]);
  assert.equal(oldVisit.lastActivityAt.getTime(), firstBeatAt);
  assert.deepEqual(
    [newVisit.startedAt.getTime(), newVisit.lastActivityAt.getTime(), newVisit.engagedMs, newVisit.day],
    [recoveredAt, recoveredAt, 15_000, day],
  );
  assert.deepEqual(
    [newVisit.entryPath, newVisit.exitPath, newVisit.pageViews, newVisit.isNewVisitor],
    [path, path, 1, false],
  );
  assert.equal(newVisit.visitorMarker, oldVisit.visitorMarker);
  assert.equal(newVisit.sessionMarker, oldVisit.sessionMarker);
  assert.equal(newVisit.sourceChannel, oldVisit.sourceChannel);
  assert.equal(newVisit.firstChannel, oldVisit.firstChannel);
  assert.deepEqual(
    [newVisit.utmSource, newVisit.utmMedium, newVisit.utmCampaign, newVisit.locale, newVisit.browser, newVisit.deviceType],
    [oldVisit.utmSource, oldVisit.utmMedium, oldVisit.utmCampaign, oldVisit.locale, oldVisit.browser, oldVisit.deviceType],
  );

  const [oldEvent, newEvent] = events;
  assert.deepEqual([oldEvent.engagedMs, oldEvent.pageType, oldEvent.effectSlug], [5000, 'effect', 'magnetic-button']);
  assert.deepEqual(
    [newEvent.occurredAt.getTime(), newEvent.day, newEvent.pagePath, newEvent.pageType, newEvent.effectSlug, newEvent.prevPath],
    [recoveredAt, day, path, 'effect', 'magnetic-button', null],
  );
  assert.deepEqual(
    [newEvent.engagedMs, newEvent.isNewVisitor, newEvent.sourceChannel, newEvent.utmSource, newEvent.locale],
    [15_000, false, oldEvent.sourceChannel, 'newsletter', 'zh'],
  );
  assert.notEqual(newEvent.eventId, beatId);

  const realtime = await admin.realtime();
  assert.equal(realtime.activeVisitors5m, 1);
  assert.equal(realtime.pv30m, 1);

  const { row } = await content.pageDetail({ range: 'today', path });
  assert.deepEqual(
    [row.pv, row.uv, row.sessions, row.engagedMs, row.avgEngagedMs, row.entries, row.exits],
    [2, 1, 2, 20_000, 10_000, 2, 2],
  );
  assert.equal(row.lastVisitAt, new Date(recoveredAt).toISOString());
  const listRow = (await content.pages({ range: 'today', pageSize: 100 })).rows.find((item) => item.path === path);
  assert.ok(listRow);
  for (const field of ['pv', 'uv', 'sessions', 'engagedMs', 'avgEngagedMs', 'entries', 'exits', 'lastVisitAt']) {
    assert.equal(listRow[field], row[field], field);
  }
  const overview = await admin.overview({ range: 'today' });
  assert.equal(overview.metrics.pv, row.pv);
  assert.equal(overview.metrics.uv, row.uv);
});

for (const idleMinutes of [29, 30, 31]) {
  test(`a heartbeat after ${idleMinutes} idle minutes follows the 30 minute session boundary`, async (t) => {
    const { db, admin, content, service } = await fixture(t);
    let clock = dayStartUtc(beijingDay()).getTime() + 3600_000;
    t.mock.method(Date, 'now', () => clock);
    const path = '/';
    const tab = { sessionId: randomUUID(), visitorId: randomUUID() };
    await service.recordPageview({ ...tab, path, eventId: randomUUID() }, context);
    clock += 5000;
    await service.heartbeat({ sessionId: tab.sessionId, path, eventId: randomUUID(), deltaMs: 9000 }, context);
    clock += idleMinutes * 60_000;
    const beatAt = clock;
    await service.heartbeat({ sessionId: tab.sessionId, path, eventId: randomUUID(), deltaMs: 15_000 }, context);

    const visits = await db.visitSession.findMany({ orderBy: { startedAt: 'asc' } });
    const events = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
    const split = idleMinutes >= 30;
    assert.equal(visits.length, split ? 2 : 1);
    assert.equal(events.length, split ? 2 : 1);
    assert.deepEqual(events.map((event) => event.sessionId), visits.map((visit) => visit.id));
    if (split) {
      assert.deepEqual(visits.map((visit) => visit.engagedMs), [9000, 15_000]);
      assert.deepEqual(events.map((event) => event.engagedMs), [9000, 15_000]);
      assert.equal(visits[1].startedAt.getTime(), beatAt);
      assert.equal(events[1].occurredAt.getTime(), beatAt);
      assert.equal(visits[1].visitorMarker, visits[0].visitorMarker);
    } else {
      assert.equal(visits[0].engagedMs, 24_000);
      assert.equal(events[0].engagedMs, 24_000);
      assert.equal(visits[0].lastActivityAt.getTime(), beatAt);
    }
    const { row } = await content.pageDetail({ range: 'today', path });
    assert.deepEqual(
      [row.pv, row.sessions, row.engagedMs, row.avgEngagedMs],
      [split ? 2 : 1, split ? 2 : 1, 24_000, split ? 12_000 : 24_000],
    );
    assert.equal((await admin.realtime()).activeVisitors5m, 1);
  });
}

test('repeated recovery heartbeats reuse the new session and do not duplicate page views', async (t) => {
  const { db, service } = await fixture(t);
  let clock = dayStartUtc(beijingDay()).getTime() + 3600_000;
  t.mock.method(Date, 'now', () => clock);
  const path = '/effects/magnetic-button';
  const tab = { sessionId: randomUUID(), visitorId: randomUUID() };
  await service.recordPageview({ ...tab, path, eventId: randomUUID() }, context);
  clock += 31 * 60_000;
  const firstBeat = { sessionId: tab.sessionId, path, deltaMs: 15_000, eventId: randomUUID() };
  await service.heartbeat(firstBeat, context);
  await service.heartbeat(firstBeat, context);
  assert.equal(await db.visitSession.count(), 2);
  assert.equal(await db.pageViewEvent.count(), 2);
  const recovered = (await db.visitSession.findMany({ orderBy: { startedAt: 'desc' } }))[0];
  assert.equal(recovered.engagedMs, 15_000);

  clock += 15_000;
  await service.heartbeat({ sessionId: tab.sessionId, path, eventId: randomUUID(), deltaMs: 15_000 }, context);
  assert.equal(await db.visitSession.count(), 2);
  assert.equal(await db.pageViewEvent.count(), 2);
  assert.equal((await db.visitSession.findUniqueOrThrow({ where: { id: recovered.id } })).engagedMs, 30_000);
  const events = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  assert.deepEqual(events.map((event) => event.engagedMs), [0, 30_000]);
  assert.notEqual(events[1].eventId, firstBeat.eventId);
});

test('recovery without a previous visit stays ignored and leaves no session or page view', async (t) => {
  const { db, service } = await fixture(t);
  let clock = dayStartUtc(beijingDay()).getTime() + 3600_000;
  t.mock.method(Date, 'now', () => clock);
  const response = await service.heartbeat({
    sessionId: randomUUID(), path: '/', eventId: randomUUID(), deltaMs: 15_000,
  }, context);
  assert.deepEqual(response, { ok: true });
  assert.equal(await db.visitSession.count(), 0);
  assert.equal(await db.pageViewEvent.count(), 0);
});

test('cross-midnight recovery keeps the old exit day and starts the new visit today', async (t) => {
  const { db, admin, content, service } = await fixture(t);
  const dayOne = beijingDay();
  const dayTwo = dayOne + 1;
  let clock = dayStartUtc(dayOne).getTime() + 23 * 3600_000 + 50 * 60_000;
  t.mock.method(Date, 'now', () => clock);
  const path = '/effects/magnetic-button';
  const tab = { sessionId: randomUUID(), visitorId: randomUUID() };
  await service.recordPageview({ ...tab, path, eventId: randomUUID() }, context);
  clock += 31 * 60_000;
  await service.heartbeat({ sessionId: tab.sessionId, path, eventId: randomUUID(), deltaMs: 15_000 }, context);

  const visits = await db.visitSession.findMany({ orderBy: { startedAt: 'asc' } });
  assert.deepEqual(visits.map((visit) => [visit.day, visit.startedAt.getTime(), visit.engagedMs]), [
    [dayOne, dayStartUtc(dayOne).getTime() + 23 * 3600_000 + 50 * 60_000, 0],
    [dayTwo, clock, 15_000],
  ]);
  assert.deepEqual(visits.map((visit) => visit.exitPath), [path, path]);
  const events = await db.pageViewEvent.findMany({ orderBy: { occurredAt: 'asc' } });
  assert.deepEqual(events.map((event) => [event.day, event.engagedMs]), [[dayOne, 0], [dayTwo, 15_000]]);

  const firstDay = await content.pageDetail({ from: dayString(dayOne), to: dayString(dayOne), path });
  const secondDay = await content.pageDetail({ from: dayString(dayTwo), to: dayString(dayTwo), path });
  const combined = await content.pageDetail({ from: dayString(dayOne), to: dayString(dayTwo), path });
  assert.deepEqual(
    [firstDay.row.pv, firstDay.row.sessions, firstDay.row.engagedMs, firstDay.row.lastVisitAt],
    [1, 1, 0, new Date(clock - 31 * 60_000).toISOString()],
  );
  assert.deepEqual(
    [secondDay.row.pv, secondDay.row.sessions, secondDay.row.engagedMs, secondDay.row.lastVisitAt],
    [1, 1, 15_000, new Date(clock).toISOString()],
  );
  assert.deepEqual(
    [combined.row.pv, combined.row.sessions, combined.row.engagedMs, combined.row.exits],
    [2, 2, 15_000, 2],
  );
  assert.equal((await admin.realtime()).activeVisitors5m, 1);
  assert.equal((await admin.realtime()).pv30m, 1);
});
