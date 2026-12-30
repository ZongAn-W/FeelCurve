const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { AdminService } = require('../dist/admin/admin.service');
const { McpService } = require('../dist/admin/mcp.service');
const { ExportsService } = require('../dist/admin/exports.service');
const { beijingDay, dayString } = require('../dist/analytics/time');

async function createReport(t) {
  const dir = mkdtempSync(join(tmpdir(), 'fc-admin-mcp-'));
  const db = new PrismaClient({ datasourceUrl: 'file:' + join(dir, 'mcp.db') });
  t.after(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT PRIMARY KEY, "createdAt" DATETIME NOT NULL)');
  for (const file of ['20261228_admin_analytics.sql', '20261228_mcp_usage.sql', '20261230_growth_analytics.sql', '20261230_mcp_search_telemetry.sql']) {
    const sql = readFileSync(join(__dirname, '../prisma/changes', file), 'utf8').replace(/^\s*--.*$/gm, '');
    for (const statement of sql.split(';')) {
      if (statement.trim()) await db.$executeRawUnsafe(statement);
    }
  }
  const mcp = new McpService(db, new AdminService(db));
  const csv = new ExportsService(db, null, null, null, mcp);
  const now = Date.now();
  t.mock.method(Date, 'now', () => now);
  return { db, mcp, csv, now, day: beijingDay(now) };
}

test('MCP latency includes the slow tail, and CSV retains all client versions', async (t) => {
  const { db, mcp, csv, now, day } = await createReport(t);
  // Each version has 1,000 calls. The slower 10,000 calls are failures.
  await db.$executeRawUnsafe(`
    WITH RECURSIVE calls(n) AS (
      VALUES(1) UNION ALL SELECT n + 1 FROM calls WHERE n < 110000
    )
    INSERT INTO McpCallEvent (id, day, occurredAt, tool, client, clientVersion, success, durationMs)
    SELECT 'call-' || n, ?, ?, 'get_effect', 'cursor', 'v' || (n % 110),
           n <= 100000, CASE WHEN n <= 100000 THEN 1 ELSE 1000 END FROM calls`, day, now);
  await db.mcpCallEvent.createMany({
    data: [
      { day, tool: 'protocol:initialize', client: 'cursor', success: true, durationMs: 50000 },
      { day, tool: 'search_effects', client: 'cursor', success: true, durationMs: null },
    ],
  });
  const report = await mcp.report({ range: 'today' });
  assert.equal(report.calls.totalToolCalls, 110001);
  assert.equal(report.latency.samples, 110000);
  assert.equal(report.latency.avgDurationMs, 92);
  assert.equal(report.latency.p95DurationMs, 1000);
  assert.equal(report.search.searchToDetailRate, 110000);
  const exported = await csv.mcpCsv({ range: 'today', locale: 'en' });
  const [header, ...rows] = exported.csv.trim().split('\r\n');
  const versionColumn = header.split(',').indexOf('Client version');
  assert.ok(versionColumn >= 0);
  const versions = rows.map((row) => row.split(',')[versionColumn]).filter(Boolean);
  assert.deepEqual(new Set(versions), new Set(Array.from({ length: 110 }, (_, n) => 'v' + n)));
  assert.equal(exported.truncated, false);
  assert.equal(exported.count, rows.length);
  assert.equal(exported.total, rows.length);
  const searchRow = rows.find((row) => row.startsWith('Tool,search_effects,'));
  assert.equal(searchRow.split(',')[header.split(',').indexOf('Detail calls / successful searches')], '110000');
  const empty = await mcp.report({ range: 'yesterday' });
  assert.equal(empty.latency.samples, 0);
  assert.equal(empty.latency.avgDurationMs, null);
  assert.equal(empty.latency.p95DurationMs, null);
});

test('MCP all-time counts include earlier aggregates without adding historical fetches to a day', async (t) => {
  const { db, mcp, now, day } = await createReport(t);
  const dimensions = { slug: 'magnetic-button', stack: 'react', variant: 'full', lang: 'zh', client: 'codex' };
  await db.mcpPromptUse.create({ data: { ...dimensions, count: 9, effectiveCount: 6 } });
  await db.usageEvent.create({ data: {
    ...dimensions, occurredAt: new Date(now), day, source: 'mcp', eventId: 'fetch-1',
    effective: true, dedupReason: 'first_use',
  } });
  const current = await mcp.report({ range: 'today' });
  assert.equal(current.prompts.raw, 1);
  assert.equal(current.prompts.effective, 1);
  const history = await mcp.report({ range: 'all' });
  assert.equal(history.prompts.raw, 9);
  assert.equal(history.prompts.effective, 6);
  const client = history.clients.find((row) => row.client === dimensions.client);
  assert.equal(client.promptGets, 9);
  assert.equal(client.promptEffective, 6);
  for (const rows of [history.topEffects, history.stacks, history.variants, history.langs]) {
    assert.equal(rows.length, 1);
    assert.equal(rows[0].raw, 9);
    assert.equal(rows[0].effective, 6);
  }
  assert.equal(history.series.at(-1).day, dayString(day));
  assert.equal(history.series.length, 1);
  assert.equal(history.series.at(-1).promptRaw, 1);
  assert.equal(history.series.at(-1).promptEffective, 1);
  assert.equal(history.series.reduce((sum, row) => sum + row.promptRaw, 0), 1);
});

test('MCP call records filter protocol, tool, client, result, and error independently of fetch records', async (t) => {
  const { db, mcp, now, day } = await createReport(t);
  const common = { day, occurredAt: new Date(now), tool: 'get_effect', client: 'cursor', success: false, errorCategory: 'not_found' };
  await db.mcpCallEvent.createMany({ data: [
    { ...common, id: 'a' },
    { ...common, id: 'b' },
    { ...common, id: 'c', tool: 'search_effects', success: true, errorCategory: null, resultCount: 0 },
    { ...common, id: 'd', tool: 'protocol:initialize', success: true, errorCategory: null },
    { ...common, id: 'e', client: 'codex' },
    { ...common, id: 'f', errorCategory: 'invalid_input' },
    { ...common, id: 'g', day: day - 1, occurredAt: new Date(now - 86400000) },
  ] });
  const filter = { range: 'today', tool: 'get_effect', client: 'cursor', success: 'false', errorCategory: 'not_found', pageSize: '1' };
  const first = await mcp.calls(filter);
  assert.equal(first.total, 2);
  assert.equal(first.totalPages, 2);
  assert.equal(first.rows[0].id, 'b');
  assert.equal((await mcp.calls({ ...filter, page: '2' })).rows[0].id, 'a');
  const search = await mcp.calls({ range: 'today', tool: 'search_effects' });
  assert.equal(search.total, 1);
  assert.equal(search.rows[0].resultCount, 0);
  assert.equal((await mcp.calls({ tool: 'protocol:initialize' })).total, 1);
  assert.equal((await mcp.calls({ success: 'true' })).total, 2);
  assert.equal((await mcp.calls({ tool: 'get_effect_prompt' })).total, 0);
  for (const query of [{ tool: 'other' }, { client: 'bad' }, { success: 'yes' }, { errorCategory: 'bad' }, { page: '0' }, { pageSize: '101' }, { extra: 'x' }]) {
    await assert.rejects(mcp.calls(query), { status: 400 });
  }
});
