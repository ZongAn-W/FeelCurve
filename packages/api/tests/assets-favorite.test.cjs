const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const test = require('node:test');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { createAssetsTestDb } = require('./helpers/assets-test-db.cjs');

test('canceling a legacy favorite leaves existing presets and collections intact', async (t) => {
  const fixture = createAssetsTestDb('assets-favorite-');
  const previous = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    FEATURE_ASSETS: process.env.FEATURE_ASSETS,
  };
  process.env.DATABASE_URL = fixture.url;
  process.env.JWT_SECRET = 'test-assets-favorite-secret';
  process.env.FEATURE_ASSETS = 'true';
  const { AppModule } = require('../dist/app.module');
  const db = new PrismaClient();
  const user = await db.user.create({
    data: {
      email: 'favorite-assets@example.com',
      password: await bcrypt.hash('FavoritePass-12345', 4),
    },
  });
  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(0, '127.0.0.1');
  t.after(async () => {
    await app.close();
    await db.$disconnect();
    fixture.cleanup();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const base = (await app.getUrl()) + '/api';
  const request = (path, init = {}) => fetch(base + path, init);
  const login = await request('/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: user.email, password: 'FavoritePass-12345' }),
  });
  const cookie = login.headers
    .getSetCookie()
    .find((item) => item.startsWith('fc_session='))
    .split(';')[0];
  const headers = { cookie };
  assert.equal((await request('/effects/magnetic-button/favorite', { method: 'PUT', headers })).status, 200);
  const createResponse = await request('/me/collections', {
    method: 'POST',
    headers: {
      ...headers,
      'content-type': 'application/json',
      'idempotency-key': randomUUID(),
    },
    body: JSON.stringify({
      title: '收藏整理后保留',
      entries: [{ target: { kind: 'effect', slug: 'magnetic-button' } }],
    }),
  });
  assert.equal(createResponse.status, 201);
  const collection = await createResponse.json();
  const unfavorite = await request('/effects/magnetic-button/favorite', {
    method: 'DELETE',
    headers,
  });
  assert.equal(unfavorite.status, 200);
  assert.equal((await unfavorite.json()).favorited, false);
  assert.equal(await db.effectFavorite.count({ where: { userId: user.id } }), 0);
  const detail = await request(`/me/collections/${collection.id}`, { headers });
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).currentVersion.entries.length, 1);
  assert.deepEqual(await request('/me/favorites', { headers }).then((r) => r.json()), {
    slugs: [],
  });
});
