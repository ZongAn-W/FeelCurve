const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { readFileSync, mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');

test('public copies HTTP API persists only aggregated dimensions', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-copies-')), 'test.db');
  const { AppModule } = require('../dist/app.module');
  const db = new PrismaClient();
  await db.$executeRawUnsafe(readFileSync(join(__dirname, '../prisma/changes/20261227_prompt_copy.sql'), 'utf8'));
  const app = await NestFactory.create(AppModule, { logger: false });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(0, '127.0.0.1');
  t.after(async () => { await app.close(); await db.$disconnect(); });
  const base = await app.getUrl() + '/effects/';
  const get = async (path) => (await fetch(base + path)).json();
  const post = (slug, fields = {}) => fetch(base + slug + '/copies', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stack: 'react', variant: 'full', lang: 'zh', requestId: randomUUID(), ...fields }),
  });
  const slug = 'magnetic-button';
  assert.deepEqual(await get(slug + '/copies'), { slug, count: 0 });
  assert.equal((await post('unknown')).status, 400);
  for (const fields of [{ stack: 'html' }, { lang: 'fr' }, { variant: [] }, { count: 42 }, { requestId: 'x' }, { source: 'private' }]) {
    assert.equal((await post(slug, fields)).status, 400);
  }
  const responses = await Promise.all(Array.from({ length: 12 }, () => post(slug)));
  assert.ok(responses.every((r) => r.status === 200));
  assert.equal((await get(slug + '/copies')).count, 12);
  const event = { requestId: randomUUID(), stack: 'auto', variant: 'retrofit', lang: 'en' };
  const duplicates = await Promise.all([post(slug, event), post(slug, event)]);
  for (const response of duplicates) assert.deepEqual(await response.json(), { slug, count: 13 });
  await post('nav-indicator', { stack: 'vue', variant: 'compact' });
  const { counts } = await get('copies');
  assert.equal(counts[slug], 13);
  assert.equal(counts['nav-indicator'], 1);
  assert.equal(counts['elastic-slider'], 0);
  assert.equal(await db.promptCopy.count(), 3);
  await db.$disconnect();
  assert.equal((await db.promptCopy.aggregate({ where: { slug }, _sum: { count: true } }))._sum.count, 13);
  for (let i = 22; i < 30; i++) assert.equal((await post(slug, event)).status, 200);
  assert.equal((await post(slug)).status, 429);
  assert.equal((await get(slug + '/copies')).count, 13);
});
