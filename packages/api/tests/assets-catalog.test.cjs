const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const test = require('node:test');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { createAssetsTestDb } = require('./helpers/assets-test-db.cjs');

const BASE_PARAMS = {
  radius: 140,
  pull: 8,
  stiffness: 260,
  damping: 20,
  scale: 1.03,
  glow: false,
};

function paramDefs(extra = false) {
  return [
    { key: 'radius', kind: 'number', min: 80, max: 220, step: 5, default: 140 },
    { key: 'pull', kind: 'number', min: 0, max: 36, step: 1, default: 16 },
    { key: 'stiffness', kind: 'number', min: 60, max: 600, step: 10, default: 260 },
    { key: 'damping', kind: 'number', min: 6, max: 40, step: 1, default: 20 },
    { key: 'scale', kind: 'number', min: 1, max: 1.1, step: 0.005, default: 1.02 },
    { key: 'glow', kind: 'boolean', default: true },
    ...(extra ? [{ key: 'extra', kind: 'boolean', default: false }] : []),
  ];
}

test('catalog changes are detected: same-slug spec changes require repair, delisting hides current target', async (t) => {
  const fixture = createAssetsTestDb('assets-catalog-');
  const previous = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    FEATURE_ASSETS: process.env.FEATURE_ASSETS,
  };
  process.env.DATABASE_URL = fixture.url;
  process.env.JWT_SECRET = 'test-assets-catalog-secret';
  process.env.FEATURE_ASSETS = 'true';
  const { AppModule } = require('../dist/app.module');
  const { installCatalog } = require('../dist/copies/catalog');
  const db = new PrismaClient();
  const user = await db.user.create({
    data: {
      email: 'catalog-assets@example.com',
      password: await bcrypt.hash('CatalogPass-12345', 4),
    },
  });
  await db.catalogItem.create({
    data: {
      slug: 'magnetic-button',
      builtin: true,
      status: 'live',
      published: null,
      updatedAt: new Date(),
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
    body: JSON.stringify({ email: user.email, password: 'CatalogPass-12345' }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers
    .getSetCookie()
    .find((item) => item.startsWith('fc_session='))
    .split(';')[0];

  installCatalog(['magnetic-button']);
  const firstSpec = await (await request('/assets/specs/magnetic-button')).json();
  assert.equal(firstSpec.runtimeRef, 'official:magnetic-button');
  const body = {
    title: '规格变化验证',
    target: { kind: 'catalog', slug: 'magnetic-button', specRef: firstSpec.specRef },
    params: BASE_PARAMS,
    stack: 'vue',
    variant: 'compact',
    promptLang: 'zh',
  };
  const createdResponse = await request('/me/presets', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      cookie,
      'idempotency-key': randomUUID(),
    },
    body: JSON.stringify(body),
  });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();

  // Same slug, changed parameter structure (one added parameter).
  await db.catalogItem.update({
    where: { slug: 'magnetic-button' },
    data: {
      published: JSON.stringify({
        spec: { params: paramDefs(true) },
        packageId: null,
      }),
    },
  });
  const changedSpec = await (await request('/assets/specs/magnetic-button')).json();
  assert.notEqual(changedSpec.specRef, firstSpec.specRef);
  assert.ok(changedSpec.params.some((param) => param.key === 'extra'));
  const changedDetail = await (
    await request(`/me/presets/${created.id}`, { headers: { cookie } })
  ).json();
  assert.equal(changedDetail.currentTarget.available, true);
  assert.equal(changedDetail.currentTarget.specRef, changedSpec.specRef);
  assert.deepEqual(changedDetail.currentVersion.setting.params, BASE_PARAMS);

  const staleVersion = await request(`/me/presets/${created.id}/versions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      cookie,
      'idempotency-key': randomUUID(),
    },
    body: JSON.stringify({ ...body, expectedRevision: 1 }),
  });
  const staleVersionBody = await staleVersion.json();
  assert.equal(staleVersion.status, 409);
  assert.equal(staleVersionBody.message, 'SPEC_CHANGED');
  assert.equal(staleVersionBody.currentSpecRef, changedSpec.specRef);

  const restore = await request(
    `/me/presets/${created.id}/versions/${created.versionId}/restore`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie,
        'idempotency-key': randomUUID(),
      },
      body: JSON.stringify({ expectedRevision: 1 }),
    },
  );
  const restoreBody = await restore.json();
  assert.equal(restore.status, 409);
  assert.equal(restoreBody.message, 'SPEC_CHANGED');
  assert.ok(restoreBody.issues.some((issue) => issue.key === 'extra' && issue.code === 'missing'));
  assert.equal(await db.workVersion.count({ where: { workId: created.id } }), 1);

  // The target is delisted: old private snapshots stay readable, mutation/restore stops.
  installCatalog([]);
  assert.equal((await request('/assets/specs/magnetic-button')).status, 404);
  const unavailableDetail = await (
    await request(`/me/presets/${created.id}`, { headers: { cookie } })
  ).json();
  assert.equal(unavailableDetail.currentTarget.available, false);
  assert.deepEqual(unavailableDetail.currentVersion.setting.params, BASE_PARAMS);
  const unavailableRestore = await request(
    `/me/presets/${created.id}/versions/${created.versionId}/restore`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie,
        'idempotency-key': randomUUID(),
      },
      body: JSON.stringify({ expectedRevision: 1 }),
    },
  );
  assert.equal(unavailableRestore.status, 404);
  assert.equal((await unavailableRestore.json()).message, 'EFFECT_UNAVAILABLE');
  const unavailableCreate = await request('/me/presets', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      cookie,
      'idempotency-key': randomUUID(),
    },
    body: JSON.stringify({ ...body, title: '已下架目标' }),
  });
  assert.equal(unavailableCreate.status, 404);
  assert.equal(await db.work.count({ where: { ownerId: user.id, kind: 'preset' } }), 1);
});
