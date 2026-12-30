const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');

const { AdminService } = require('../dist/admin/admin.service');
const { overviewHistory } = require('../dist/admin/overview-history');
const { ExportsService } = require('../dist/admin/exports.service');
const { beijingDay, dayString, dayStartUtc } = require('../dist/analytics/time');
const { markCollectionStart } = require('../dist/analytics/tracking-start');

function statements(sql) {
  return sql
    .split(';')
    .map((s) => s.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim())
    .filter(Boolean);
}

let eventCounter = 0;
function eventId(prefix) {
  eventCounter += 1;
  return `${prefix}-${eventCounter}`;
}

function atHour(day, hour = 12) {
  return new Date(dayStartUtc(day).getTime() + hour * 3600 * 1000);
}

async function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'fc-history-edge-'));
  process.env.DATABASE_URL = 'file:' + join(dir, 'test.db');
  const db = new PrismaClient();
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  await db.$executeRawUnsafe('CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectFavorite_userId_slug_key" ON "EffectFavorite"("userId", "slug");');
  await db.$executeRawUnsafe('CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE);');
  await db.$executeRawUnsafe('CREATE UNIQUE INDEX "EffectLike_userId_slug_key" ON "EffectLike"("userId", "slug");');
  for (const file of ['20261227_prompt_copy.sql', '20261228_daily_copies.sql', '20261229_copy_window.sql', '20261228_mcp_usage.sql', '20261229_email_codes.sql', '20261228_admin_analytics.sql', '20261230_growth_analytics.sql', '20261230_mcp_search_telemetry.sql']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', file), 'utf8');
    for (const statement of statements(sql)) await db.$executeRawUnsafe(statement);
  }
  t.after(async () => {
    await db.$disconnect();
  });
  return { db, admin: new AdminService(db) };
}

async function addPage(db, day, marker, hour = 10) {
  await db.pageViewEvent.create({
    data: {
      id: eventId('edge-page-id'),
      eventId: eventId('edge-page-event'),
      occurredAt: atHour(day, hour),
      day,
      pagePath: '/',
      pageType: 'home',
      visitorMarker: marker,
      sessionId: 'edge-session-' + marker,
      sourceChannel: 'direct',
    },
  });
}

async function setMetric(db, day, scope, metric, value) {
  await db.$executeRawUnsafe(
    'INSERT INTO DailyMetric (day, scope, dim1, dim2, dim3, dim4, metric, value, updatedAt) VALUES (?, ?, \'\', \'\', \'\', \'\', ?, ?, CURRENT_TIMESTAMP) ' +
      'ON CONFLICT(day, scope, dim1, dim2, dim3, dim4, metric) DO UPDATE SET value = excluded.value, updatedAt = CURRENT_TIMESTAMP',
    day,
    scope,
    metric,
    value,
  );
}

async function addSummary(db, day, opts = {}) {
  await setMetric(db, day, 'rollup', 'done', 1);
  if (opts.observedThrough !== undefined) {
    await setMetric(db, day, 'rollup', 'observedThrough', opts.observedThrough);
  }
  if (opts.overviewComplete !== false) {
    await setMetric(db, day, 'overview', 'complete', 1);
  }
  if (opts.pv) await setMetric(db, day, 'traffic', 'pv', opts.pv);
  if (opts.webRaw) await setMetric(db, day, 'usage', 'rawCopies', opts.webRaw);
  if (opts.webEffective) await setMetric(db, day, 'usage', 'effectiveCopies', opts.webEffective);
  if (opts.mcpRaw) await setMetric(db, day, 'overview', 'mcpRaw', opts.mcpRaw);
  if (opts.mcpEffective) await setMetric(db, day, 'overview', 'mcpEffective', opts.mcpEffective);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const input = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && input[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function rowsAsObjects(csv) {
  const rows = parseCsv(csv);
  const headers = rows[0];
  return rows.slice(1).filter((r) => r.length > 1).map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ''])));
}

test('partial detail with a full-day archive never uses partial UV as complete', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  const day = today - 3;
  await addPage(db, day, 'one');
  await addPage(db, day, 'one');

  const partial = await admin.overview({ range: 'custom', from: dayString(day), to: dayString(day) });
  assert.equal(partial.metrics.pv, 2);
  assert.equal(partial.metrics.uv, 1);
  assert.equal(partial.metrics.rawUsage, null);
  assert.equal(partial.metrics.webRaw, null);
  assert.equal(partial.metrics.mcpRaw, null);
  assert.equal(partial.metrics.pvComplete, true);
  assert.equal(partial.metrics.usageComplete, false);
  assert.equal(partial.metrics.completeness, 'partial');
  assert.equal(partial.metrics.sources.pv, 'detail');
  assert.equal(partial.metrics.sources.usage, 'none');
  assert.ok(partial.metrics.reasons.includes('missing_detail'));

  const beforeHistory = await overviewHistory(db, day, day);
  assert.equal(beforeHistory.days[0].hasDetail, false);
  assert.equal(beforeHistory.days[0].hasHourlyDetail, false);
  assert.equal(beforeHistory.days[0].detail.rows, 1);

  await addSummary(db, day, {
    observedThrough: today,
    pv: 3,
    webRaw: 2,
    webEffective: 1,
    mcpRaw: 1,
    mcpEffective: 1,
  });
  const resolved = await admin.overview({ range: 'custom', from: dayString(day), to: dayString(day) });
  assert.equal(resolved.metrics.pv, 3);
  assert.equal(resolved.metrics.uv, null);
  assert.equal(resolved.metrics.rawUsage, 3);
  assert.equal(resolved.metrics.pvComplete, true);
  assert.equal(resolved.metrics.uvComplete, false);
  assert.equal(resolved.metrics.usageComplete, true);
  assert.equal(resolved.metrics.completeness, 'partial');
  assert.equal(resolved.metrics.sources.pv, 'rollup');
  assert.equal(resolved.metrics.sources.usage, 'rollup');
  assert.ok(resolved.metrics.reasons.includes('detail_mismatch'));
  assert.ok(resolved.metrics.reasons.includes('uv_unavailable'));

  const afterHistory = await overviewHistory(db, day, day);
  assert.equal(afterHistory.days[0].hasDetail, false);
  assert.equal(afterHistory.days[0].hasTrustedRollup, true);
  assert.equal(afterHistory.days[0].hasHourlyDetail, false);

  const exporter = new ExportsService(db, null, null, null, null, admin);
  const csv = await exporter.overviewCsv({ range: 'custom', from: dayString(day), to: dayString(day), locale: 'en' });
  const current = rowsAsObjects(csv.csv)[0];
  assert.equal(current.PV, '3');
  assert.equal(current.UV, '');
  assert.equal(current['Usage raw'], '3');
  assert.equal(current.Completeness, 'partial');
  assert.equal(current['UV complete'], 'No');
  assert.equal(current['Usage complete'], 'Yes');
  assert.match(current.Sources, /pv=rollup/);
  assert.match(current['Reason codes'], /uv_unavailable/);
});

test('missing yesterday is empty in screen and CSV until a completed summary proves zero', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  const day = today - 1;

  const missing = await admin.overview({ range: 'custom', from: dayString(day), to: dayString(day) });
  assert.equal(missing.metrics.pv, null);
  assert.equal(missing.metrics.uv, null);
  assert.equal(missing.metrics.rawUsage, null);
  assert.equal(missing.metrics.pvComplete, false);
  assert.equal(missing.metrics.usageComplete, false);
  assert.equal(missing.metrics.completeness, 'unavailable');
  assert.ok(missing.metrics.reasons.includes('missing_detail'));

  const exporter = new ExportsService(db, null, null, null, null, admin);
  const query = { range: 'custom', from: dayString(day), to: dayString(day), locale: 'en' };
  const missingCsv = rowsAsObjects((await exporter.overviewCsv(query)).csv)[0];
  assert.equal(missingCsv.PV, '');
  assert.equal(missingCsv.UV, '');
  assert.equal(missingCsv['Usage raw'], '');
  assert.equal(missingCsv['Web raw'], '');
  assert.equal(missingCsv['MCP raw'], '');
  assert.equal(missingCsv.Completeness, 'unavailable');
  assert.equal(missingCsv['PV complete'], 'No');
  assert.equal(missingCsv['Usage complete'], 'No');
  assert.match(missingCsv['Reason codes'], /missing_detail/);
  assert.ok(missingCsv.Notes.length > 0);

  await addSummary(db, day, { observedThrough: today });
  const zero = await admin.overview({ range: 'custom', from: dayString(day), to: dayString(day) });
  assert.equal(zero.metrics.pv, 0);
  assert.equal(zero.metrics.uv, 0);
  assert.equal(zero.metrics.rawUsage, 0);
  assert.equal(zero.metrics.pvComplete, true);
  assert.equal(zero.metrics.uvComplete, true);
  assert.equal(zero.metrics.usageComplete, true);
  assert.equal(zero.metrics.completeness, 'complete');
  assert.equal(zero.metrics.sources.pv, 'rollup');
  assert.equal(zero.metrics.sources.usage, 'rollup');
  assert.deepEqual(zero.metrics.reasons, []);

  const zeroCsv = rowsAsObjects((await exporter.overviewCsv(query)).csv)[0];
  assert.equal(zeroCsv.PV, '0');
  assert.equal(zeroCsv.UV, '0');
  assert.equal(zeroCsv['Usage raw'], '0');
  assert.equal(zeroCsv['Web raw'], '0');
  assert.equal(zeroCsv['MCP raw'], '0');
  assert.equal(zeroCsv.Completeness, 'complete');
  assert.equal(zeroCsv['PV complete'], 'Yes');
  assert.equal(zeroCsv['UV complete'], 'Yes');
  assert.equal(zeroCsv['Usage complete'], 'Yes');
  assert.equal(zeroCsv['Reason codes'], '');

  const history = await overviewHistory(db, day, day);
  assert.equal(history.days[0].hasDetail, false);
  assert.equal(history.days[0].hasTrustedRollup, true);
  assert.equal(history.days[0].detail.rows, 0);
});

test('collection marker makes a truly empty retained day zero, but earlier days stay uncollected', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  await markCollectionStart(db, today);

  const before = await admin.overview({ range: 'custom', from: dayString(today - 2), to: dayString(today - 2) });
  assert.equal(before.metrics.pv, null);
  assert.equal(before.metrics.uv, null);
  assert.equal(before.metrics.rawUsage, null);
  assert.equal(before.metrics.completeness, 'unavailable');
  assert.deepEqual(before.metrics.reasons, ['uncollected']);

  const empty = await admin.overview({ range: 'today' });
  assert.equal(empty.today.pv, 0);
  assert.equal(empty.today.uv, 0);
  assert.equal(empty.today.rawUsage, 0);
  assert.equal(empty.today.pvComplete, true);
  assert.equal(empty.today.uvComplete, true);
  assert.equal(empty.today.usageComplete, true);
  assert.equal(empty.today.completeness, 'complete');
  assert.equal(empty.today.sources.pv, 'detail');
  assert.deepEqual(empty.today.reasons, []);

  const history = await overviewHistory(db, today, today, today, 'marker');
  assert.equal(history.days[0].pv, 0);
  assert.equal(history.days[0].hasDetail, false);
  assert.equal(history.days[0].hasHourlyDetail, false);
});
