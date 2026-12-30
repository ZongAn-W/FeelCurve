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
  const dir = mkdtempSync(join(tmpdir(), 'fc-history-'));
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
  const admin = new AdminService(db);
  return { db, admin };
}

async function addPage(db, day, marker, hour = 10) {
  const occurredAt = atHour(day, hour);
  await db.pageViewEvent.create({
    data: {
      id: eventId('page-id'),
      eventId: eventId('page-event'),
      occurredAt,
      day,
      pagePath: '/',
      pageType: 'home',
      visitorMarker: marker,
      sessionId: 'session-' + marker,
      sourceChannel: 'direct',
    },
  });
}

async function addUsage(db, day, source, effective, hour = 12) {
  await db.usageEvent.create({
    data: {
      id: eventId('usage-id'),
      eventId: eventId('usage-event'),
      occurredAt: atHour(day, hour),
      day,
      slug: 'magnetic-button',
      source,
      stack: 'react',
      variant: 'full',
      lang: 'zh',
      dedupReason: effective ? 'first_use' : 'same_day_duplicate',
      effective,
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
  const pv = opts.pv ?? 0;
  const webRaw = opts.webRaw ?? 0;
  const webEffective = opts.webEffective ?? 0;
  const mcpRaw = opts.mcpRaw ?? 0;
  const mcpEffective = opts.mcpEffective ?? 0;
  await setMetric(db, day, 'rollup', 'done', 1);
  if (opts.observedThrough !== undefined && opts.observedThrough !== null) {
    await setMetric(db, day, 'rollup', 'observedThrough', opts.observedThrough);
  }
  if (pv) await setMetric(db, day, 'traffic', 'pv', pv);
  if (webRaw) await setMetric(db, day, 'usage', 'rawCopies', webRaw);
  if (webEffective) await setMetric(db, day, 'usage', 'effectiveCopies', webEffective);
  if (opts.overviewComplete !== false) {
    await setMetric(db, day, 'overview', 'complete', 1);
    if (mcpRaw) await setMetric(db, day, 'overview', 'mcpRaw', mcpRaw);
    if (mcpEffective) await setMetric(db, day, 'overview', 'mcpEffective', mcpEffective);
  }
}

async function removeDaySummaries(db, day) {
  await db.$executeRawUnsafe(
    'DELETE FROM DailyMetric WHERE day = ? AND scope IN (\'rollup\', \'traffic\', \'usage\', \'overview\')',
    day,
  );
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

test('overview history: missing detail/summary is never zero and real zero needs proof', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  const trackDay = today - 10;
  const zeroDay = today - 2;
  await addPage(db, trackDay, 'tracker');

  const missing = await admin.overview({ range: 'custom', from: dayString(zeroDay), to: dayString(zeroDay) });
  assert.equal(missing.metrics.pv, null);
  assert.equal(missing.metrics.uv, null);
  assert.equal(missing.metrics.rawUsage, null);
  assert.equal(missing.metrics.pvComplete, false);
  assert.equal(missing.metrics.pvUnavailable, true);
  assert.equal(missing.metrics.usageUnavailable, true);
  assert.equal(missing.metrics.completeness, 'unavailable');
  assert.ok(missing.metrics.reasons.includes('missing_detail'));

  await addSummary(db, zeroDay, { observedThrough: today, overviewComplete: true });
  const provenZero = await admin.overview({ range: 'custom', from: dayString(zeroDay), to: dayString(zeroDay) });
  assert.equal(provenZero.metrics.pv, 0);
  assert.equal(provenZero.metrics.uv, 0);
  assert.equal(provenZero.metrics.rawUsage, 0);
  assert.equal(provenZero.metrics.pvComplete, true);
  assert.equal(provenZero.metrics.uvComplete, true);
  assert.equal(provenZero.metrics.usageComplete, true);
  assert.equal(provenZero.metrics.completeness, 'complete');
  assert.equal(provenZero.metrics.sources.pv, 'rollup');
  assert.equal(provenZero.metrics.sources.usage, 'rollup');
  assert.deepEqual(provenZero.metrics.reasons, []);
});

test('retained missing detail uses trusted full-day archive and never invents UV', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  await addPage(db, today - 10, 'tracker');
  const day = today - 3;
  await addSummary(db, day, {
    observedThrough: today,
    overviewComplete: true,
    pv: 5,
    webRaw: 3,
    webEffective: 2,
    mcpRaw: 1,
    mcpEffective: 1,
  });

  const overview = await admin.overview({ range: 'custom', from: dayString(day), to: dayString(day) });
  assert.equal(overview.metrics.pv, 5);
  assert.equal(overview.metrics.uv, null);
  assert.equal(overview.metrics.pvComplete, true);
  assert.equal(overview.metrics.uvComplete, false);
  assert.equal(overview.metrics.usageComplete, true);
  assert.equal(overview.metrics.rawUsage, 4);
  assert.equal(overview.metrics.effectiveUsage, 3);
  assert.equal(overview.metrics.completeness, 'partial');
  assert.equal(overview.metrics.sources.pv, 'rollup');
  assert.equal(overview.metrics.sources.usage, 'rollup');
  assert.ok(overview.metrics.reasons.includes('detail_mismatch'));
  assert.ok(overview.metrics.reasons.includes('uv_unavailable'));
  assert.ok(overview.metrics.messages.zh.length > 0 && overview.metrics.messages.en.length > 0);

  const history = await overviewHistory(db, day, day);
  assert.equal(history.days[0].hasDetail, false);
  assert.equal(history.days[0].hasTrustedRollup, true);
  assert.equal(history.days[0].hasHourlyDetail, false);

  const daily = await admin.trends({ from: dayString(day), to: dayString(day), granularity: 'day' });
  assert.equal(daily.buckets.length, 1);
  assert.equal(daily.buckets[0].pv, 5);
  assert.equal(daily.buckets[0].uv, null);
  assert.equal(daily.buckets[0].rawUsage, 4);
  assert.equal(daily.buckets[0].webCopies, 3);
  assert.equal(daily.buckets[0].mcpGets, 1);
  assert.equal(daily.buckets[0].usageComplete, true);
  assert.ok(daily.buckets[0].reasons.includes('uv_unavailable'));

  const hourly = await admin.trends({ from: dayString(day), to: dayString(day), granularity: 'hour' });
  assert.equal(hourly.buckets.length, 24);
  assert.ok(hourly.buckets.every((bucket) => bucket.pv === null && bucket.uv === null && bucket.rawUsage === null));
  assert.ok(hourly.buckets.every((bucket) => bucket.pvComplete === false && bucket.uvComplete === false));
  assert.ok(hourly.buckets.every((bucket) => bucket.reasons.includes('hourly_detail_unavailable')));
});

test('archived day requires done + observedThrough full-day proof; partial rollup is unavailable', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  const oldDay = today - 100;
  await addPage(db, oldDay, 'leftover-detail');
  await addPage(db, today - 10, 'tracker');

  const noSummary = await admin.overview({ range: 'custom', from: dayString(oldDay), to: dayString(oldDay) });
  assert.equal(noSummary.metrics.pv, null);
  assert.equal(noSummary.metrics.uv, null);
  assert.equal(noSummary.metrics.rawUsage, null);
  assert.equal(noSummary.metrics.completeness, 'unavailable');
  assert.ok(noSummary.metrics.reasons.includes('missing_archive'));

  await addSummary(db, oldDay, { observedThrough: oldDay, overviewComplete: true, pv: 4, webRaw: 2, webEffective: 1, mcpRaw: 2, mcpEffective: 1 });
  const partial = await admin.overview({ range: 'custom', from: dayString(oldDay), to: dayString(oldDay) });
  assert.equal(partial.metrics.pv, null);
  assert.equal(partial.metrics.rawUsage, null);
  assert.equal(partial.metrics.completeness, 'unavailable');
  assert.ok(partial.metrics.reasons.includes('partial_rollup'));

  await addSummary(db, oldDay, { observedThrough: oldDay + 1, overviewComplete: true, pv: 4, webRaw: 2, webEffective: 1, mcpRaw: 2, mcpEffective: 1 });
  const trusted = await admin.overview({ range: 'custom', from: dayString(oldDay), to: dayString(oldDay) });
  assert.equal(trusted.metrics.pv, 4);
  assert.equal(trusted.metrics.uv, null);
  assert.equal(trusted.metrics.rawUsage, 4);
  assert.equal(trusted.metrics.effectiveUsage, 2);
  assert.equal(trusted.metrics.pvComplete, true);
  assert.equal(trusted.metrics.uvComplete, false);
  assert.equal(trusted.metrics.usageComplete, true);
  assert.equal(trusted.metrics.completeness, 'partial');
  assert.equal(trusted.metrics.sources.pv, 'rollup');
  assert.deepEqual(trusted.metrics.reasons, ['uv_unavailable']);
});

test('legacy summary exposes PV/web but leaves MCP and total usage unavailable in screen and CSV', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  const oldDay = today - 100;
  await addSummary(db, oldDay, {
    observedThrough: oldDay + 1,
    overviewComplete: false,
    pv: 7,
    webRaw: 4,
    webEffective: 2,
  });

  const overview = await admin.overview({ range: 'custom', from: dayString(oldDay), to: dayString(oldDay) });
  const metrics = overview.metrics;
  assert.equal(metrics.pv, 7);
  assert.equal(metrics.uv, null);
  assert.equal(metrics.webRaw, 4);
  assert.equal(metrics.webEffective, 2);
  assert.equal(metrics.mcpRaw, null);
  assert.equal(metrics.mcpEffective, null);
  assert.equal(metrics.rawUsage, null);
  assert.equal(metrics.effectiveUsage, null);
  assert.equal(metrics.pvComplete, true);
  assert.equal(metrics.usageComplete, false);
  assert.equal(metrics.pvUnavailable, false);
  assert.equal(metrics.usageUnavailable, true);
  assert.equal(metrics.completeness, 'partial');
  assert.equal(metrics.sources.web, 'rollup');
  assert.equal(metrics.sources.mcp, 'none');
  assert.ok(metrics.reasons.includes('legacy_rollup'));
  assert.ok(metrics.reasons.includes('uv_unavailable'));

  const daily = await admin.trends({ from: dayString(oldDay), to: dayString(oldDay), granularity: 'day' });
  assert.equal(daily.buckets[0].pv, 7);
  assert.equal(daily.buckets[0].uv, null);
  assert.equal(daily.buckets[0].webCopies, 4);
  assert.equal(daily.buckets[0].mcpGets, null);
  assert.equal(daily.buckets[0].rawUsage, null);
  assert.equal(daily.buckets[0].usageComplete, false);

  const exporter = new ExportsService(db, null, null, null, null, admin);
  const csv = await exporter.overviewCsv({ range: 'custom', from: dayString(oldDay), to: dayString(oldDay), locale: 'en' });
  assert.ok(csv.csv.startsWith('\uFEFF'));
  const rows = rowsAsObjects(csv.csv);
  assert.equal(rows.length, 3);
  const rangeRow = rows[0];
  assert.equal(rangeRow.Period, 'Selected range');
  assert.equal(rangeRow.PV, '7');
  assert.equal(rangeRow.UV, '');
  assert.equal(rangeRow['Usage raw'], '');
  assert.equal(rangeRow['Usage effective'], '');
  assert.equal(rangeRow['Web raw'], '4');
  assert.equal(rangeRow['Web effective'], '2');
  assert.equal(rangeRow['MCP raw'], '');
  assert.equal(rangeRow['PV complete'], 'Yes');
  assert.equal(rangeRow['UV complete'], 'No');
  assert.equal(rangeRow['Usage complete'], 'No');
  assert.equal(rangeRow.Completeness, 'partial');
  assert.match(rangeRow.Sources, /pv=rollup/);
  assert.match(rangeRow.Sources, /mcp=none/);
  assert.equal(rangeRow['Reason codes'], 'legacy_rollup uv_unavailable');
  assert.ok(rangeRow.Notes.length > 0);
  assert.equal(rangeRow.PV, String(metrics.pv));
  assert.equal(rangeRow.UV, metrics.uv === null ? '' : String(metrics.uv));
  assert.equal(rangeRow['MCP raw'], metrics.mcpRaw === null ? '' : String(metrics.mcpRaw));

  const zh = await exporter.overviewCsv({ range: 'custom', from: dayString(oldDay), to: dayString(oldDay), locale: 'zh' });
  const zhRows = rowsAsObjects(zh.csv);
  assert.equal(zhRows[0].完整性, 'partial');
  assert.ok(zhRows[0].说明.includes('旧版汇总'));
});

test('today partial snapshot with missing detail is unavailable, but a complete newer detail remains usable', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  await addPage(db, today - 10, 'tracker');
  await addSummary(db, today, {
    observedThrough: today,
    overviewComplete: true,
    pv: 5,
    webRaw: 3,
    webEffective: 2,
    mcpRaw: 1,
    mcpEffective: 1,
  });

  const unknown = await admin.overview({ range: 'today' });
  assert.equal(unknown.today.pv, null);
  assert.equal(unknown.today.uv, null);
  assert.equal(unknown.today.rawUsage, null);
  assert.equal(unknown.today.pvComplete, false);
  assert.equal(unknown.today.usageComplete, false);
  assert.equal(unknown.today.completeness, 'unavailable');
  assert.ok(unknown.today.reasons.includes('detail_mismatch'));
  assert.ok(unknown.today.reasons.includes('partial_rollup'));

  await addPage(db, today, 'today-a');
  await addPage(db, today, 'today-a');
  await addPage(db, today, 'today-b');
  await addPage(db, today, 'today-c');
  await addPage(db, today, 'today-d');
  await addPage(db, today, 'today-e');
  await addUsage(db, today, 'web', true);
  await addUsage(db, today, 'web', true);
  await addUsage(db, today, 'web', false);
  await addUsage(db, today, 'web', false);
  await addUsage(db, today, 'mcp', true);
  await addUsage(db, today, 'mcp', true);
  const proven = await admin.overview({ range: 'today' });
  assert.equal(proven.today.pv, 6);
  assert.equal(proven.today.uv, 5);
  assert.equal(proven.today.rawUsage, 6);
  assert.equal(proven.today.pvComplete, true);
  assert.equal(proven.today.uvComplete, true);
  assert.equal(proven.today.usageComplete, true);
  assert.equal(proven.today.completeness, 'complete');
  assert.equal(proven.today.sources.pv, 'detail');
  assert.deepEqual(proven.today.reasons, []);
});

test('cross-90-day boundary: missing archive is not zero, weekly buckets do not invent UV', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  await addPage(db, today - 10, 'tracker');
  const retained = today - 89;
  const archived1 = today - 90;
  const archived2 = today - 91;
  await addPage(db, retained, 'r1');
  await addPage(db, retained, 'r1');
  await addUsage(db, retained, 'web', true);
  await addUsage(db, retained, 'mcp', true);
  await addSummary(db, archived1, { observedThrough: retained, overviewComplete: true, pv: 3, webRaw: 2, webEffective: 1, mcpRaw: 2, mcpEffective: 1 });
  await addSummary(db, archived2, { observedThrough: archived1, overviewComplete: true, pv: 4, webRaw: 1, webEffective: 1, mcpRaw: 1, mcpEffective: 1 });

  const range = await admin.overview({ range: 'custom', from: dayString(archived2), to: dayString(retained) });
  assert.equal(range.metrics.pv, 9);
  assert.equal(range.metrics.uv, null);
  assert.equal(range.metrics.pvComplete, true);
  assert.equal(range.metrics.uvComplete, false);
  assert.equal(range.metrics.usageComplete, true);
  assert.equal(range.metrics.rawUsage, 8);
  assert.equal(range.metrics.effectiveUsage, 6);
  assert.equal(range.metrics.completeness, 'partial');
  assert.deepEqual(range.metrics.reasons, ['uv_unavailable']);
  assert.equal(range.metrics.coverage.missingDays, 0);
  assert.equal(range.metrics.coverage.detailDays, 1);

  await removeDaySummaries(db, archived2);
  const broken = await admin.overview({ range: 'custom', from: dayString(archived2), to: dayString(retained) });
  assert.equal(broken.metrics.pv, null);
  assert.equal(broken.metrics.uv, null);
  assert.equal(broken.metrics.rawUsage, null);
  assert.equal(broken.metrics.pvComplete, false);
  assert.equal(broken.metrics.usageComplete, false);
  assert.equal(broken.metrics.completeness, 'unavailable');
  assert.ok(broken.metrics.reasons.includes('missing_archive'));
  assert.equal(broken.metrics.coverage.missingDays, 1);
  assert.deepEqual(broken.metrics.coverage.sampleMissingDays, [dayString(archived2)]);

  await addSummary(db, archived2, { observedThrough: archived1, overviewComplete: true, pv: 4, webRaw: 1, webEffective: 1, mcpRaw: 1, mcpEffective: 1 });
  const weekly = await admin.trends({ from: dayString(archived2), to: dayString(retained), granularity: 'week' });
  assert.equal(weekly.totals.pv, 9);
  assert.equal(weekly.totals.uv, null);
  assert.equal(weekly.totals.uvComplete, false);
  if (weekly.buckets.every((bucket) => bucket.pv !== null)) {
    assert.equal(weekly.buckets.reduce((total, bucket) => total + bucket.pv, 0), 9);
  }
  const archivedBuckets = weekly.buckets.filter((bucket) => bucket.pvComplete && bucket.pv !== null);
  assert.ok(archivedBuckets.some((bucket) => bucket.uv === null && bucket.pv > 0));
});

test('previous comparison is null when either period is incomplete and returns when both are proven', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  await addPage(db, today - 10, 'tracker');
  for (const day of [today - 1, today - 2]) {
    await addPage(db, day, `current-${day}`);
    await addUsage(db, day, 'web', true);
    await addUsage(db, day, 'mcp', true);
  }
  const incompletePrevious = await admin.overview({ range: 'custom', from: dayString(today - 2), to: dayString(today - 1) });
  assert.equal(incompletePrevious.metrics.completeness, 'complete');
  assert.ok(incompletePrevious.previous);
  assert.equal(incompletePrevious.previous.pv, null);
  assert.equal(incompletePrevious.previous.uv, null);
  assert.equal(incompletePrevious.previous.rawUsage, null);
  assert.equal(incompletePrevious.previous.pvComplete, false);
  assert.equal(incompletePrevious.previous.usageComplete, false);
  assert.equal(incompletePrevious.previous.completeness, 'unavailable');
  assert.ok(incompletePrevious.previous.reasons.includes('comparison_unavailable'));
  assert.ok(incompletePrevious.previous.reasons.includes('missing_detail'));

  for (const day of [today - 3, today - 4]) {
    await addPage(db, day, `previous-${day}`);
    await addUsage(db, day, 'web', true);
    await addUsage(db, day, 'mcp', true);
  }
  const completePrevious = await admin.overview({ range: 'custom', from: dayString(today - 2), to: dayString(today - 1) });
  assert.equal(completePrevious.previous.pv, 2);
  assert.equal(completePrevious.previous.uv, 2);
  assert.equal(completePrevious.previous.rawUsage, 4);
  assert.equal(completePrevious.previous.effectiveUsage, 4);
  assert.equal(completePrevious.previous.pvComplete, true);
  assert.equal(completePrevious.previous.uvComplete, true);
  assert.equal(completePrevious.previous.usageComplete, true);
  assert.equal(completePrevious.previous.completeness, 'complete');
  assert.deepEqual(completePrevious.previous.reasons, []);
});

test('overviewHistory exposes reusable per-day coverage flags for range and granularity decisions', async (t) => {
  const today = beijingDay(Date.now());
  const { db } = await fixture(t);
  const detailDay = today - 5;
  const summaryDay = today - 100;
  const missingDay = today - 50;
  await addPage(db, detailDay, 'detail');
  await addUsage(db, detailDay, 'web', true);
  await addUsage(db, detailDay, 'mcp', true);
  await addSummary(db, summaryDay, { observedThrough: summaryDay + 1, overviewComplete: true, pv: 2 });
  const history = await overviewHistory(db, summaryDay, detailDay);
  assert.equal(history.retentionStartDay, today - 89);
  const detail = history.days.find((day) => day.day === detailDay);
  const summary = history.days.find((day) => day.day === summaryDay);
  const missing = history.days.find((day) => day.day === missingDay);
  assert.equal(detail.hasDetail, true);
  assert.equal(detail.hasHourlyDetail, true);
  assert.equal(detail.hasTrustedRollup, false);
  assert.equal(detail.archived, false);
  assert.equal(summary.hasDetail, false);
  assert.equal(summary.hasTrustedRollup, true);
  assert.equal(summary.hasHourlyDetail, false);
  assert.equal(summary.summary.fullDay, true);
  assert.equal(summary.summary.observedThrough, summaryDay + 1);
  assert.equal(missing.hasDetail, false);
  assert.equal(missing.hasTrustedRollup, false);
  assert.equal(missing.hasHourlyDetail, false);
  assert.equal(missing.pv, null);
  assert.ok(history.coverage.missingDays.includes(missingDay));
  assert.equal(history.coverage.firstCoveredDay, summaryDay);
  assert.equal(history.coverage.firstDetailDay, detailDay);
  assert.equal(history.coverage.firstTrustedRollupDay, summaryDay);
});

test('all-time range starts at the recorded collection day for a brand-new database', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  await markCollectionStart(db, today);
  await addPage(db, today, 'first-visitor');
  await addPage(db, today, 'first-visitor');
  await addUsage(db, today, 'web', true);
  await addUsage(db, today, 'mcp', true);

  const starts = await admin.trackingStarts();
  assert.equal(starts.collectionStartDay, today);
  assert.equal(starts.collectionStartSource, 'marker');
  assert.equal(starts.collectionStartAt, dayStartUtc(today).toISOString());

  const all = await admin.overview({ range: 'all' });
  assert.equal(all.collectionStart.day, dayString(today));
  assert.equal(all.collectionStart.source, 'marker');
  assert.equal(dayString(all.range.fromDay), dayString(today));
  assert.equal(all.metrics.pv, 2);
  assert.equal(all.metrics.uv, 1);
  assert.equal(all.metrics.rawUsage, 0);
  assert.equal(all.metrics.effectiveUsage, 0);
  assert.equal(all.metrics.sources.usage, 'cumulative');
  assert.equal(all.metrics.pvComplete, true);
  assert.equal(all.metrics.uvComplete, true);
  assert.equal(all.metrics.usageComplete, true);
  assert.equal(all.metrics.completeness, 'complete');
  assert.deepEqual(all.metrics.reasons, []);

  const allTrends = await admin.trends({ range: 'all' });
  assert.equal(allTrends.collectionStart.day, dayString(today));
  assert.equal(dayString(allTrends.range.fromDay), dayString(today));
  assert.equal(allTrends.buckets.length, 24);
  assert.equal(allTrends.totals.pv, 2);
  assert.equal(allTrends.totals.uv, 1);
  assert.equal(allTrends.completeness, 'complete');
  assert.deepEqual(allTrends.reasons, []);
});

test('fixed ranges start at the recorded collection day instead of hiding collected days', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  const startDay = today - 2;
  await markCollectionStart(db, startDay);
  await addPage(db, startDay, 'first-visitor');
  await addPage(db, today, 'first-visitor');

  const week = await admin.overview({ range: '7d' });
  assert.equal(week.range.fromDay, startDay);
  assert.equal(week.range.days, 3);
  assert.equal(week.metrics.pv, 2);
  assert.equal(week.metrics.uv, 1);
  assert.equal(week.metrics.completeness, 'complete');
  assert.deepEqual(week.metrics.reasons, []);
  assert.equal(week.previous, null);

  const trends = await admin.trends({ range: '7d' });
  assert.equal(trends.range.fromDay, today - 6);
  assert.equal(trends.buckets.length, 7);
  assert.deepEqual(trends.buckets.slice(0, 4).map((bucket) => bucket.status), ['uncollected', 'uncollected', 'uncollected', 'uncollected']);
  assert.deepEqual(trends.buckets.slice(4).map((bucket) => bucket.status), ['collected', 'collected', 'partial']);
  assert.deepEqual(trends.buckets.slice(4).map((bucket) => bucket.pv), [1, 0, 1]);
  assert.deepEqual(trends.buckets.slice(4).map((bucket) => bucket.uv), [1, 0, 1]);

  const before = await admin.overview({ from: dayString(startDay - 2), to: dayString(startDay - 1) });
  assert.equal(before.metrics.pv, null);
  assert.equal(before.metrics.uv, null);
  assert.ok(before.metrics.reasons.includes('uncollected'));

  const trendsBefore = await admin.trends({ from: dayString(startDay - 2), to: dayString(startDay - 1), granularity: 'day' });
  assert.equal(trendsBefore.buckets.length, 2);
  assert.ok(trendsBefore.buckets.every((bucket) => bucket.status === 'uncollected' && bucket.pv === null));
  assert.equal(trendsBefore.totals.pv, null);
  assert.ok(trendsBefore.reasons.includes('uncollected'));
});

test('all-time range is unavailable when no trusted collection start exists', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  await addPage(db, today, 'today-only');

  const starts = await admin.trackingStarts();
  assert.equal(starts.collectionStartDay, null);
  assert.equal(starts.collectionStartSource, null);
  const all = await admin.overview({ range: 'all' });
  assert.equal(all.collectionStart, null);
  assert.equal(all.metrics.pv, null);
  assert.equal(all.metrics.uv, null);
  assert.equal(all.metrics.rawUsage, null);
  assert.equal(all.metrics.completeness, 'unavailable');
  assert.ok(all.metrics.reasons.includes('collection_start_unavailable'));
  assert.ok(all.metrics.messages.zh.length > 0 && all.metrics.messages.en.length > 0);

  const trends = await admin.trends({ range: 'all' });
  assert.equal(trends.collectionStart, null);
  assert.deepEqual(trends.buckets, []);
  assert.equal(trends.totals.pv, null);
  assert.equal(trends.completeness, 'unavailable');
  assert.ok(trends.reasons.includes('collection_start_unavailable'));
});

test('a single archived day defaults to daily buckets with its summary values', async (t) => {
  const today = beijingDay(Date.now());
  const { db, admin } = await fixture(t);
  const oldDay = today - 100;
  await addSummary(db, oldDay, {
    observedThrough: oldDay + 1,
    overviewComplete: true,
    pv: 2,
    webRaw: 1,
    webEffective: 1,
    mcpRaw: 1,
    mcpEffective: 1,
  });

  const trends = await admin.trends({ from: dayString(oldDay), to: dayString(oldDay) });
  assert.equal(trends.granularity, 'day');
  assert.equal(trends.buckets.length, 1);
  assert.equal(trends.buckets[0].pv, 2);
  assert.equal(trends.buckets[0].uv, null);
  assert.equal(trends.buckets[0].rawUsage, 2);
  assert.equal(trends.buckets[0].status, 'collected');
  assert.equal(trends.buckets[0].completeness, 'partial');
  assert.ok(trends.buckets[0].reasons.includes('uv_unavailable'));
  assert.ok(trends.buckets[0].messages.zh.length > 0);

  const hourly = await admin.trends({ from: dayString(oldDay), to: dayString(oldDay), granularity: 'hour' });
  assert.equal(hourly.granularity, 'hour');
  assert.equal(hourly.buckets.length, 24);
  assert.ok(hourly.buckets.every((bucket) => bucket.pv === null && bucket.rawUsage === null));
  assert.ok(hourly.buckets.every((bucket) => bucket.reasons.includes('hourly_detail_unavailable')));
  assert.ok(hourly.reasons.includes('hourly_detail_unavailable'));
  assert.ok(hourly.messages.zh.length > 0 && hourly.messages.en.length > 0);
});
