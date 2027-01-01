const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { parseRecommendationOrder } = require('../dist/recommendations/recommendations.service');
const { liveSlugs } = require('../dist/copies/catalog');

function statements(sql) {
  return sql.split(';').map((statement) => statement
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .trim())
    .filter(Boolean);
}

function cookieFrom(response) {
  const raw = response.headers.getSetCookie().find((item) => item.startsWith('fc_session='));
  return raw ? raw.split(';')[0] : null;
}

test('recommendation order validation only accepts unique live effect slugs', () => {
  const slug = 'magnetic-button';
  assert.deepEqual(parseRecommendationOrder({ order: [slug] }), [slug]);
  for (const body of [
    null,
    undefined,
    'magnetic-button',
    [],
    {},
    { order: slug },
    { order: [] },
    { order: [slug, slug] },
    { order: ['not-an-effect'] },
    { order: [slug, 42] },
    { order: Array.from(liveSlugs).concat(slug) },
    { order: [slug], extra: true },
  ]) {
    assert.throws(() => parseRecommendationOrder(body), (error) => error.getStatus() === 400, JSON.stringify(body));
  }
});

test('admins save, replace, and reset the public recommendation order', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'fc-recommendations-'));
  process.env.DATABASE_URL = 'file:' + join(directory, 'test.db');
  process.env.JWT_SECRET = 'test-recommendation-order-secret-value';
  const db = new PrismaClient();
  let app;
  t.after(async () => {
    if (app) await app.close();
    await db.$disconnect();
    rmSync(directory, { recursive: true, force: true });
  });
  await db.$executeRawUnsafe(
    'CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "isAdmin" BOOLEAN NOT NULL DEFAULT 0, "sessionVersion" INTEGER NOT NULL DEFAULT 0, "lastLoginAt" DATETIME, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
  );
  const migration = readFileSync(join(__dirname, '../prisma/changes/20270101_effect_recommendations.sql'), 'utf8');
  for (const statement of statements(migration)) await db.$executeRawUnsafe(statement);
  await db.user.create({ data: { email: 'admin@example.com', password: await bcrypt.hash('AdminPass-For-Test-Only', 4), name: 'Admin', isAdmin: true } });
  await db.user.create({ data: { email: 'user@example.com', password: await bcrypt.hash('UserPass-For-Test-Only', 4), name: 'User' } });

  const { AppModule } = require('../dist/app.module');
  app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(0, '127.0.0.1');
  const base = (await app.getUrl()) + '/api';
  const defaultOrder = { order: [], updatedAt: null, customized: false };
  const publicGet = () => fetch(base + '/effects/recommendations');
  const login = (email, password) => fetch(base + '/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const initial = await publicGet();
  assert.equal(initial.status, 200);
  assert.equal(initial.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await initial.json(), defaultOrder);

  const unauthGet = await fetch(base + '/admin/recommendations');
  assert.equal(unauthGet.status, 401);
  assert.equal(unauthGet.headers.get('cache-control'), 'private, no-store');
  const unauthPut = await fetch(base + '/admin/recommendations', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ order: ['magnetic-button'] }),
  });
  assert.equal(unauthPut.status, 401);
  const userLogin = await login('user@example.com', 'UserPass-For-Test-Only');
  const userCookie = cookieFrom(userLogin);
  assert.ok(userCookie);
  assert.equal((await fetch(base + '/admin/recommendations', { headers: { cookie: userCookie } })).status, 403);
  assert.equal((await fetch(base + '/admin/recommendations', { method: 'DELETE', headers: { cookie: userCookie } })).status, 403);

  const adminLogin = await login('admin@example.com', 'AdminPass-For-Test-Only');
  assert.equal(adminLogin.status, 200);
  const adminCookie = cookieFrom(adminLogin);
  assert.ok(adminCookie);
  const adminGet = () => fetch(base + '/admin/recommendations', { headers: { cookie: adminCookie } });
  const adminPut = (body) => fetch(base + '/admin/recommendations', {
    method: 'PUT',
    headers: { 'content-type': 'application/json', cookie: adminCookie },
    body: JSON.stringify(body),
  });
  const adminDelete = () => fetch(base + '/admin/recommendations', { method: 'DELETE', headers: { cookie: adminCookie } });

  const adminInitial = await adminGet();
  assert.equal(adminInitial.status, 200);
  assert.equal(adminInitial.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await adminInitial.json(), defaultOrder);

  for (const body of [
    [],
    {},
    { order: 'magnetic-button' },
    { order: [] },
    { order: ['magnetic-button', 'magnetic-button'] },
    { order: ['not-an-effect'] },
    { order: ['magnetic-button'], extra: true },
  ]) {
    const response = await adminPut(body);
    assert.equal(response.status, 400, JSON.stringify(body));
    assert.equal((await response.json()).message, 'INVALID_RECOMMENDATION_ORDER');
  }
  assert.equal(await db.effectRecommendation.count(), 0);
  assert.deepEqual(await (await publicGet()).json(), defaultOrder);

  const order = ['nav-indicator', 'magnetic-button'];
  const savedResponse = await adminPut({ order });
  assert.equal(savedResponse.status, 200);
  assert.equal(savedResponse.headers.get('cache-control'), 'private, no-store');
  const saved = await savedResponse.json();
  assert.deepEqual(saved.order, order);
  assert.equal(saved.customized, true);
  assert.ok(saved.updatedAt && !Number.isNaN(Date.parse(saved.updatedAt)));
  assert.deepEqual(await (await publicGet()).json(), saved);
  assert.deepEqual(await (await adminGet()).json(), saved);
  assert.equal(await db.effectRecommendation.count(), 1);

  assert.equal((await adminPut({ order: ['not-an-effect'] })).status, 400);
  assert.deepEqual(await (await publicGet()).json(), saved);

  const reversed = order.slice().reverse();
  const reversedResponse = await adminPut({ order: reversed });
  assert.equal(reversedResponse.status, 200);
  const replaced = await reversedResponse.json();
  assert.deepEqual(replaced.order, reversed);
  assert.equal(replaced.customized, true);
  assert.deepEqual(await (await publicGet()).json(), replaced);
  assert.equal(await db.effectRecommendation.count(), 1);

  const resetResponse = await adminDelete();
  assert.equal(resetResponse.status, 200);
  assert.equal(resetResponse.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await resetResponse.json(), defaultOrder);
  assert.deepEqual(await (await publicGet()).json(), defaultOrder);
  assert.equal(await db.effectRecommendation.count(), 0);
  const secondReset = await adminDelete();
  assert.equal(secondReset.status, 200);
  assert.deepEqual(await secondReset.json(), defaultOrder);

  const single = ['nav-indicator'];
  assert.deepEqual((await (await adminPut({ order: single })).json()).order, single);
  assert.deepEqual((await (await publicGet()).json()).order, single);
});
