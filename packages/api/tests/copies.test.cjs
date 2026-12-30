const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { readFileSync, mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');

test('public totals count one copy per five-minute window while raw counts keep all prompt types', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-copies-')), 'test.db');
  const { AppModule } = require('../dist/app.module');
  const db = new PrismaClient();
  await db.$executeRawUnsafe(readFileSync(join(__dirname, '../prisma/changes/20261227_prompt_copy.sql'), 'utf8'));
  await db.$executeRawUnsafe("INSERT INTO PromptCopy VALUES ('nav-indicator','react','full','zh',5,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)");
  const migration = readFileSync(join(__dirname, '../prisma/changes/20261228_daily_copies.sql'), 'utf8');
  for (const sql of migration.split(';').filter((s) => s.trim())) await db.$executeRawUnsafe(sql);
  const windowMigration = readFileSync(join(__dirname, '../prisma/changes/20261229_copy_window.sql'), 'utf8');
  for (const sql of windowMigration.split(';').map((s) => s.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim()).filter(Boolean)) await db.$executeRawUnsafe(sql);
  const usageMigration = readFileSync(join(__dirname, '../prisma/changes/20261228_mcp_usage.sql'), 'utf8');
  await db.$executeRawUnsafe(usageMigration);
  const analyticsMigration = readFileSync(join(__dirname, '../prisma/changes/20261228_admin_analytics.sql'), 'utf8');
  await db.$executeRawUnsafe('CREATE TABLE IF NOT EXISTS "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  for (const sql of analyticsMigration.split(';').map((s) => s.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim()).filter(Boolean)) await db.$executeRawUnsafe(sql);
  const growthMigration = readFileSync(join(__dirname, '../prisma/changes/20261230_growth_analytics.sql'), 'utf8');
  for (const sql of growthMigration.split(';').map((s) => s.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim()).filter(Boolean)) await db.$executeRawUnsafe(sql);
  const mcpTelemetryMigration = readFileSync(join(__dirname, '../prisma/changes/20261230_mcp_search_telemetry.sql'), 'utf8');
  for (const sql of mcpTelemetryMigration.split(';').map((s) => s.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n').trim()).filter(Boolean)) await db.$executeRawUnsafe(sql);
  const legacy = await db.promptCopy.findFirstOrThrow();
  assert.equal(legacy.count, 5);
  assert.equal(legacy.effectiveCount, 0);
  const app = await NestFactory.create(AppModule, { logger: false });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(0, '127.0.0.1');
  t.after(async () => { await app.close(); await db.$disconnect(); });
  const base = await app.getUrl() + '/effects/';
  const get = async (path) => (await fetch(base + path)).json();
  const browserId = randomUUID();
  const post = (slug, fields = {}) => fetch(base + slug + '/copies', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stack: 'react', variant: 'full', lang: 'zh', requestId: randomUUID(), browserId, ...fields }),
  });
  const slug = 'magnetic-button';
  assert.deepEqual(await get(slug + '/copies'), { slug, count: 0 });
  assert.equal((await post('unknown')).status, 400);
  for (const fields of [{ stack: 'html' }, { lang: 'fr' }, { variant: [] }, { count: 42 }, { requestId: 'x' }, { source: 'private' }, { browserId: 'invalid' }, { userId: 'spoof' }, { day: 22 }]) {
    assert.equal((await post(slug, fields)).status, 400);
  }
  const responses = await Promise.all(Array.from({ length: 12 }, () => post(slug)));
  assert.ok(responses.every((r) => r.status === 200));
  assert.equal((await get(slug + '/copies')).count, 1);
  assert.equal((await db.promptCopy.aggregate({ where: { slug }, _sum: { count: true } }))._sum.count, 12);
  const event = { requestId: randomUUID(), stack: 'auto', variant: 'retrofit', lang: 'en' };
  const duplicates = await Promise.all([post(slug, event), post(slug, event)]);
  for (const response of duplicates) assert.deepEqual(await response.json(), { slug, count: 1 });
  assert.equal((await db.promptCopy.aggregate({ where: { slug }, _sum: { count: true } }))._sum.count, 13);
  await post(slug, { browserId: randomUUID() });
  await post(slug, { browserId: undefined });
  await post('nav-indicator', { stack: 'vue', variant: 'compact' });
  const { counts } = await get('copies');
  assert.equal(counts[slug], 2);
  assert.equal(counts['nav-indicator'], 1);
  assert.equal(counts['elastic-slider'], 0);
  assert.equal(await db.promptCopy.count(), 4);
  assert.equal(await db.promptCopyWindow.count(), 3);
  assert.ok(!JSON.stringify(await db.promptCopyWindow.findMany()).includes(browserId));
  await db.$disconnect();
  assert.equal((await db.promptCopy.aggregate({ where: { slug }, _sum: { count: true } }))._sum.count, 15);
  for (let i = 27; i < 30; i++) assert.equal((await post(slug, event)).status, 200);
  assert.equal((await post(slug)).status, 429);
  assert.equal((await get(slug + '/copies')).count, 2);

  const { CopiesService } = require('../dist/copies/copies.service');
  const { ConfigService } = require('@nestjs/config');
  const freshService = () => new CopiesService(db, app.get(ConfigService));
  const service = freshService();
  const other = 'elastic-slider';
  const record = (account, id, instance = service) => instance.record(other, {
    stack: 'react', variant: 'compact', lang: 'en', browserId: id, requestId: randomUUID(),
  }, 'local', account).then((r) => r.count);
  let now = Date.parse('2030-01-01T15:59:59.999Z');
  t.mock.method(Date, 'now', () => now);
  assert.equal(await record(null, browserId), 1);
  assert.equal(await record('a', browserId), 1); // guest signs in within the window
  assert.equal(await record('a', randomUUID(), freshService()), 1); // different device and process
  assert.equal(await record('b', browserId), 2); // shared browser, different account
  assert.equal(await record(null, browserId), 2); // logout
  now += 5 * 60 * 1000 - 1;
  assert.equal(await record(null, browserId), 2); // still inside the five-minute window
  now += 1;
  assert.equal(await record(null, browserId), 3);
  assert.equal(await record('a', browserId), 3); // guest credit carried into the signed-in copy
  const secondDevice = randomUUID();
  assert.equal(await record('a', secondDevice), 3); // account is active on another device
  now += 5 * 60 * 1000 - 1;
  assert.equal(await record('a', secondDevice), 3); // account still blocked at five minutes minus one millisecond
  now += 1;
  assert.equal(await record('a', secondDevice), 4); // account claim expired
  assert.equal(await record(null, browserId), 5); // guest browser claim expired
  assert.equal(await db.promptCopyWindow.count(), 3);
  assert.ok(!JSON.stringify(await db.promptCopyWindow.findMany()).includes(browserId));
  assert.equal((await db.promptCopy.findFirstOrThrow({ where: { slug: other } })).count, 12);

  const visitor = randomUUID();
  let failOnce = true;
  const recovering = new CopiesService({
    promptCopy: db.promptCopy,
    $transaction: (fn) => db.$transaction(async (tx) => {
      await fn(tx);
      if (failOnce) {
        failOnce = false;
        throw new Error('simulated rollback');
      }
    }),
  }, app.get(ConfigService));
  const first = record(null, visitor, recovering);
  const next = record(null, visitor, recovering);
  await assert.rejects(first, /simulated rollback/);
  assert.equal(await next, 6);
  assert.equal((await db.promptCopy.findFirstOrThrow({ where: { slug: other } })).count, 13);

  const before = await get('usage');
  assert.equal(before.counts[slug], 2);
  assert.equal(before.counts[other], 6);
  const eventMcp = { slug, stack: 'vue', lang: 'zh', variant: 'retrofit', client: 'cursor', address: '192.0.2.5' };
  const report = (fields = {}, headers = {}) => fetch(new URL('/internal/mcp-usage', base), {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-feelcurve-source': 'mcp', ...headers },
    body: JSON.stringify({ ...eventMcp, ...fields }),
  });
  for (const headers of [{origin:'https://example.org'}, {'x-real-ip':'192.0.2.11'}, {'x-feelcurve-source':''}]) {
    assert.equal((await report({}, headers)).status, 403);
  }
  for (const fields of [{client:'private-ua'}, {slug:'unknown'}, {address:'bad'}, {prompt:'private'}, {stack:'bad'}]) {
    assert.equal((await report(fields)).status, 400);
  }
  const batch = await Promise.all(Array.from({ length: 5 }, () => report()));
  assert.ok(batch.every(response => response.status === 204));
  await freshService().recordMcp({ ...eventMcp, stack: 'react', lang: 'en' });
  const after = await get('usage');
  assert.deepEqual([after.counts[slug], after.web[slug], after.mcp[slug]], [3, 2, 1]);
  assert.equal((await get('copies')).counts[slug], 2);
  await report({ client: 'codex' });
  await report({ address: '2001:db8::1' });
  await report({ slug: other });
  now += 5 * 60 * 1000;
  await report();
  const last = await get('usage');
  assert.equal(last.counts[slug], 6);
  assert.equal(last.counts[other], 7);
  assert.equal((await db.mcpPromptUse.aggregate({ where: { slug }, _sum: { count: true } }))._sum.count, 9);
  for (const rows of [await db.mcpPromptUse.findMany(), await db.promptCopyWindow.findMany(), last]) {
    assert.ok(!JSON.stringify(rows).includes(eventMcp.address));
  }
});
