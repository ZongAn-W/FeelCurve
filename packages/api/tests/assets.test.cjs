const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const test = require('node:test');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');
const { createAssetsTestDb } = require('./helpers/assets-test-db.cjs');

function sessionCookie(response, name = 'fc_session') {
  const raw = response.headers
    .getSetCookie()
    .find((item) => item.startsWith(name + '='));
  return raw ? raw.split(';')[0] : null;
}

const MAGNETIC_A = {
  radius: 140,
  pull: 8,
  stiffness: 260,
  damping: 20,
  scale: 1.03,
  glow: false,
};

test('M1 private presets and collections: isolation, versions, idempotency, conflicts, deletion and switches', async (t) => {
  const fixture = createAssetsTestDb('assets-api-');
  const previousEnv = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    MAIL_PROVIDER: process.env.MAIL_PROVIDER,
    FEATURE_ASSETS: process.env.FEATURE_ASSETS,
  };
  process.env.DATABASE_URL = fixture.url;
  process.env.JWT_SECRET = 'test-private-assets-secret';
  process.env.MAIL_PROVIDER = 'log';
  process.env.FEATURE_ASSETS = 'true';
  const originalFetch = globalThis.fetch;
  const { AppModule } = require('../dist/app.module');
  const { MailService } = require('../dist/auth/mail.service');
  const db = new PrismaClient();
  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(0, '127.0.0.1');
  t.after(async () => {
    globalThis.fetch = originalFetch;
    await app.close();
    await db.$disconnect();
    fixture.cleanup();
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  const base = (await app.getUrl()) + '/api';
  const request = (path, init = {}) => originalFetch(base + path, init);
  const send = (method, path, body, cookie, extraHeaders = {}) =>
    request(path, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...(cookie ? { cookie } : {}),
        ...extraHeaders,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  const readJson = async (response) => {
    const text = await response.text();
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      return text;
    }
  };
  const json = async (response, expectedStatus) => {
    const body = await readJson(response);
    assert.equal(
      response.status,
      expectedStatus,
      `expected ${expectedStatus}, got ${response.status}: ${JSON.stringify(body)}`,
    );
    return body;
  };

  const password = 'AssetsPass-12345';
  const passwordHash = await bcrypt.hash(password, 4);
  const userA = await db.user.create({
    data: { email: 'asset-a@example.com', password: passwordHash, name: '甲' },
  });
  const userB = await db.user.create({
    data: { email: 'asset-b@example.com', password: passwordHash, name: '乙' },
  });
  const login = async (email) => {
    const response = await send('POST', '/auth/login', { email, password });
    await json(response, 200);
    const cookie = sessionCookie(response);
    assert.ok(cookie);
    return cookie;
  };
  const cookieA = await login(userA.email);
  const cookieB = await login(userB.email);
  const sentCodes = [];
  const mail = app.get(MailService);
  mail.sendVerificationCode = async (email, code, purpose) => {
    sentCodes.push({ email, code, purpose });
  };

  // Existing reactions must never be touched by private asset writes.
  const favorite = await db.effectFavorite.create({
    data: { userId: userA.id, slug: 'magnetic-button' },
  });
  const like = await db.effectLike.create({
    data: { userId: userA.id, slug: 'magnetic-button' },
  });
  await db.effectFavorite.create({
    data: { userId: userB.id, slug: 'spotlight-card' },
  });
  const favoriteCreatedAt = favorite.createdAt.toISOString();
  const likeCreatedAt = like.createdAt.toISOString();

  // Public config and spec metadata.
  const configResponse = await request('/assets/config');
  assert.equal((await json(configResponse, 200)).assets, true);
  assert.match(configResponse.headers.get('cache-control'), /no-store/);
  const specResponse = await request('/assets/specs/magnetic-button');
  const spec = await json(specResponse, 200);
  assert.match(spec.specRef, /^spec_[a-f0-9]{16}$/);
  assert.equal(spec.params.length, 6);
  assert.match(specResponse.headers.get('cache-control'), /no-store/);
  await json(await request('/assets/specs/not-a-real-effect'), 404);
  assert.equal((await request('/me/presets', { headers: { cookie: cookieA } })).status, 200);
  assert.equal((await request('/me/presets')).status, 401);

  // A collection is private and needs no public profile.
  const collectionKey = 'collection-create-1';
  const createCollection = () =>
    send(
      'POST',
      '/me/collections',
      {
        title: '结账页',
        description: '提交与纠错的一组交互',
        tags: ['项目', '结账'],
        entries: [],
      },
      cookieA,
      { 'idempotency-key': collectionKey },
    );
  const firstCollectionResponse = await createCollection();
  const collection = await json(firstCollectionResponse, 201);
  assert.deepEqual(
    {
      kind: collection.kind,
      visibility: collection.visibility,
      revision: collection.revision,
      versionNumber: collection.versionNumber,
    },
    { kind: 'collection', visibility: 'private', revision: 1, versionNumber: 1 },
  );
  assert.match(collection.id, /^col_/);
  const replayCollection = await json(await createCollection(), 201);
  assert.equal(replayCollection.id, collection.id);
  assert.equal(await db.work.count({ where: { ownerId: userA.id, kind: 'collection' } }), 1);
  const conflictKeyCollection = await send(
    'POST',
    '/me/collections',
    { title: '换标题', entries: [] },
    cookieA,
    { 'idempotency-key': collectionKey },
  );
  assert.equal(conflictKeyCollection.status, 409);
  assert.equal((await json(conflictKeyCollection, 409)).message, 'IDEMPOTENCY_CONFLICT');

  const basePreset = {
    title: '后台 · 轻吸附',
    description: '后台按钮的轻量吸附',
    tags: ['后台', '按钮'],
    target: { kind: 'catalog', slug: 'magnetic-button', specRef: spec.specRef },
    params: MAGNETIC_A,
    stack: 'vue',
    variant: 'compact',
    promptLang: 'zh',
  };

  // addTo is atomic: a stale collection revision never leaves an orphan preset.
  const staleAddTo = await send(
    'POST',
    '/me/presets',
    {
      ...basePreset,
      addTo: { collectionId: collection.id, expectedRevision: 99 },
    },
    cookieA,
    { 'idempotency-key': 'preset-stale-addto' },
  );
  const staleAddToBody = await json(staleAddTo, 409);
  assert.deepEqual(
    {
      message: staleAddToBody.message,
      resource: staleAddToBody.resource,
      currentRevision: staleAddToBody.currentRevision,
    },
    { message: 'REVISION_CONFLICT', resource: 'collection', currentRevision: 1 },
  );
  assert.equal(await db.work.count({ where: { ownerId: userA.id, kind: 'preset' } }), 0);
  assert.equal(await db.assetIdempotency.count({ where: { userId: userA.id } }), 1);

  const presetKey = 'preset-create-1';
  const createPresetWithCollection = (body = basePreset, key = presetKey) =>
    send(
      'POST',
      '/me/presets',
      { ...body, addTo: { collectionId: collection.id, expectedRevision: 1 } },
      cookieA,
      { 'idempotency-key': key },
    );
  const presetResponse = await createPresetWithCollection();
  const preset = await json(presetResponse, 201);
  assert.match(preset.id, /^pre_/);
  assert.equal(preset.kind, 'preset');
  assert.equal(preset.visibility, 'private');
  assert.equal(preset.revision, 1);
  assert.equal(preset.versionNumber, 1);
  assert.equal(preset.collection.id, collection.id);
  assert.equal(preset.collection.revision, 2);
  assert.match(preset.collection.entryKey, /^ent_/);
  assert.match(presetResponse.headers.get('cache-control'), /private, no-store/);
  assert.match(presetResponse.headers.get('x-robots-tag'), /noindex/);

  // Same key and same content replays; same key and new content conflicts.
  const replayPreset = await json(await createPresetWithCollection(), 201);
  assert.deepEqual(replayPreset, preset);
  const changedContent = await createPresetWithCollection(
    { ...basePreset, title: '另一份设置' },
    presetKey,
  );
  assert.equal(changedContent.status, 409);
  assert.equal((await json(changedContent, 409)).message, 'IDEMPOTENCY_CONFLICT');
  assert.equal(await db.work.count({ where: { ownerId: userA.id, kind: 'preset' } }), 1);

  // Double POST with the same key writes one work and returns the same ID.
  const raceKey = 'preset-double-click';
  const raceResponses = await Promise.all([
    send(
      'POST',
      '/me/presets',
      { ...basePreset, title: '双击只写一次' },
      cookieA,
      { 'idempotency-key': raceKey },
    ),
    send(
      'POST',
      '/me/presets',
      { ...basePreset, title: '双击只写一次' },
      cookieA,
      { 'idempotency-key': raceKey },
    ),
  ]);
  const raceBodies = await Promise.all(raceResponses.map((response) => json(response, 201)));
  assert.equal(raceBodies[0].id, raceBodies[1].id);
  assert.equal(
    await db.work.count({ where: { ownerId: userA.id, kind: 'preset' } }),
    2,
  );
  // The same name is allowed; different IDs distinguish the copies.
  const namedCopy = await json(
    await send('POST', '/me/presets', { ...basePreset, title: '后台 · 轻吸附' }, cookieA, {
      'idempotency-key': 'same-name-allowed',
    }),
    201,
  );
  assert.ok(namedCopy.id !== preset.id && namedCopy.id !== raceBodies[0].id);
  const missingKey = await send('POST', '/me/presets', basePreset, cookieA);
  assert.equal(missingKey.status, 400);
  assert.equal((await json(missingKey, 400)).message, 'IDEMPOTENCY_KEY_REQUIRED');

  // The sample contract data can be restored exactly by another session.
  const presetDetailResponse = await request(`/me/presets/${preset.id}`, {
    headers: { cookie: cookieA },
  });
  const presetDetail = await json(presetDetailResponse, 200);
  assert.equal(presetDetail.kind, 'preset');
  assert.equal(presetDetail.visibility, 'private');
  assert.equal(presetDetail.revision, 1);
  assert.deepEqual(presetDetail.currentVersion.setting.params, MAGNETIC_A);
  assert.equal(presetDetail.currentVersion.setting.stack, 'vue');
  assert.equal(presetDetail.currentVersion.setting.variant, 'compact');
  assert.equal(presetDetail.currentVersion.setting.promptLang, 'zh');
  assert.equal(presetDetail.currentTarget.available, true);
  assert.equal(presetDetail.currentTarget.specRef, spec.specRef);
  assert.equal(presetDetail.versions.length, 1);
  assert.match(presetDetailResponse.headers.get('cache-control'), /private, no-store/);
  const collectionDetailAfterAdd = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(collectionDetailAfterAdd.revision, 2);
  assert.equal(collectionDetailAfterAdd.currentVersion.entries.length, 1);
  const addedEntry = collectionDetailAfterAdd.currentVersion.entries[0];
  assert.equal(addedEntry.entryKey, preset.collection.entryKey);
  assert.equal(addedEntry.target.presetId, preset.id);
  assert.equal(addedEntry.available, true);
  assert.deepEqual(addedEntry.settings.params, MAGNETIC_A);

  // Another account cannot see or mutate any private object, note or version.
  for (const path of [
    `/me/works/${preset.id}`,
    `/me/presets/${preset.id}`,
    `/me/works/${preset.id}/versions`,
    `/me/works/${preset.id}/versions/${preset.versionId}`,
    `/me/collections/${collection.id}`,
    `/me/works/${collection.id}/notes`,
  ]) {
    const denied = await request(path, { headers: { cookie: cookieB } });
    assert.equal(denied.status, 404, path);
    assert.equal((await json(denied, 404)).message, 'WORK_UNAVAILABLE');
  }
  const deniedWrite = await send(
    'POST',
    `/me/presets/${preset.id}/versions`,
    {
      ...basePreset,
      params: { ...MAGNETIC_A, radius: 150 },
      expectedRevision: 1,
    },
    cookieB,
    { 'idempotency-key': 'cross-account-update' },
  );
  assert.equal(deniedWrite.status, 404);
  const deniedNote = await send(
    'PUT',
    `/me/works/${collection.id}/notes/${addedEntry.entryKey}`,
    { text: '越权备注' },
    cookieB,
  );
  assert.equal(deniedNote.status, 404);
  const deniedAddTo = await send(
    'POST',
    '/me/presets',
    {
      ...basePreset,
      title: '越权加入',
      addTo: { collectionId: collection.id, expectedRevision: 2 },
    },
    cookieB,
    { 'idempotency-key': 'cross-account-addto' },
  );
  assert.equal(deniedAddTo.status, 404);
  assert.equal(await db.work.count({ where: { ownerId: userB.id, kind: 'preset' } }), 0);
  assert.deepEqual(
    await db.work.findMany({ where: { ownerId: userB.id }, select: { id: true } }),
    [],
  );

  // Server-side settings validation and specification changes.
  const specChanged = await send(
    'POST',
    '/me/presets',
    { ...basePreset, target: { ...basePreset.target, specRef: 'spec_0000000000000000' } },
    cookieA,
    { 'idempotency-key': 'spec-changed' },
  );
  const specChangedBody = await json(specChanged, 409);
  assert.equal(specChangedBody.message, 'SPEC_CHANGED');
  assert.equal(specChangedBody.currentSpecRef, spec.specRef);
  const outOfRange = await send(
    'POST',
    '/me/presets',
    { ...basePreset, params: { ...MAGNETIC_A, radius: 999 } },
    cookieA,
    { 'idempotency-key': 'invalid-range' },
  );
  const outOfRangeBody = await json(outOfRange, 400);
  assert.equal(outOfRangeBody.message, 'INVALID_SETTINGS');
  assert.equal(outOfRangeBody.issues[0].key, 'radius');
  assert.equal(outOfRangeBody.issues[0].code, 'max');
  const offStep = await send(
    'POST',
    '/me/presets',
    { ...basePreset, params: { ...MAGNETIC_A, scale: 1.031 } },
    cookieA,
    { 'idempotency-key': 'invalid-step' },
  );
  assert.equal((await json(offStep, 400)).issues[0].code, 'step');
  const missingParam = await send(
    'POST',
    '/me/presets',
    {
      ...basePreset,
      params: { radius: 140, pull: 8, stiffness: 260, damping: 20, scale: 1.03 },
    },
    cookieA,
    { 'idempotency-key': 'invalid-missing' },
  );
  assert.equal((await json(missingParam, 400)).issues[0].code, 'missing');
  const extraParam = await send(
    'POST',
    '/me/presets',
    { ...basePreset, params: { ...MAGNETIC_A, surprise: true } },
    cookieA,
    { 'idempotency-key': 'invalid-extra' },
  );
  assert.equal((await json(extraParam, 400)).issues[0].code, 'unknown');
  const invalidStack = await send(
    'POST',
    '/me/presets',
    { ...basePreset, stack: 'angular' },
    cookieA,
    { 'idempotency-key': 'invalid-stack' },
  );
  assert.equal(invalidStack.status, 400);

  // Appending a version keeps the old snapshot unchanged.
  const versionTwo = await json(
    await send(
      'POST',
      `/me/presets/${preset.id}/versions`,
      {
        ...basePreset,
        title: '后台 · 轻吸附 v2',
        params: { ...MAGNETIC_A, radius: 150, glow: true },
        expectedRevision: 1,
      },
      cookieA,
      { 'idempotency-key': 'preset-version-2' },
    ),
    201,
  );
  assert.equal(versionTwo.versionNumber, 2);
  assert.equal(versionTwo.revision, 2);
  const detailAfterUpdate = await json(
    await request(`/me/presets/${preset.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(detailAfterUpdate.currentVersion.setting.params.radius, 150);
  assert.equal(detailAfterUpdate.versions.length, 2);
  const oldVersion = await json(
    await request(`/me/works/${preset.id}/versions/${preset.versionId}`, {
      headers: { cookie: cookieA },
    }),
    200,
  );
  assert.deepEqual(oldVersion.setting.params, MAGNETIC_A);
  assert.equal(oldVersion.number, 1);
  const staleUpdate = await send(
    'POST',
    `/me/presets/${preset.id}/versions`,
    { ...basePreset, params: { ...MAGNETIC_A, radius: 155 }, expectedRevision: 1 },
    cookieA,
    { 'idempotency-key': 'preset-stale-version' },
  );
  const staleUpdateBody = await json(staleUpdate, 409);
  assert.deepEqual(
    {
      message: staleUpdateBody.message,
      resource: staleUpdateBody.resource,
      currentRevision: staleUpdateBody.currentRevision,
    },
    { message: 'REVISION_CONFLICT', resource: 'preset', currentRevision: 2 },
  );

  // Two devices update the same revision: exactly one new version is written.
  const competing = await Promise.all([
    send(
      'POST',
      `/me/presets/${preset.id}/versions`,
      {
        ...basePreset,
        title: '设备 A 更新',
        params: { ...MAGNETIC_A, radius: 155 },
        expectedRevision: 2,
      },
      cookieA,
      { 'idempotency-key': 'preset-race-a' },
    ),
    send(
      'POST',
      `/me/presets/${preset.id}/versions`,
      {
        ...basePreset,
        title: '设备 B 更新',
        params: { ...MAGNETIC_A, radius: 160 },
        expectedRevision: 2,
      },
      cookieA,
      { 'idempotency-key': 'preset-race-b' },
    ),
  ]);
  const competingStatuses = competing.map((response) => response.status).sort();
  assert.deepEqual(competingStatuses, [201, 409]);
  const afterRace = await json(
    await request(`/me/presets/${preset.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(afterRace.revision, 3);
  assert.equal(afterRace.versions.length, 3);

  // Restoring an old version appends a new version, leaving history intact.
  const restored = await json(
    await send(
      'POST',
      `/me/presets/${preset.id}/versions/${preset.versionId}/restore`,
      { expectedRevision: 3 },
      cookieA,
      { 'idempotency-key': 'preset-restore-v1' },
    ),
    201,
  );
  assert.equal(restored.versionNumber, 4);
  assert.equal(restored.revision, 4);
  assert.equal(restored.restoredFromVersionId, preset.versionId);
  const detailAfterRestore = await json(
    await request(`/me/presets/${preset.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.deepEqual(detailAfterRestore.currentVersion.setting.params, MAGNETIC_A);
  assert.equal(detailAfterRestore.versions.length, 4);
  const oldVersionAgain = await json(
    await request(`/me/works/${preset.id}/versions/${preset.versionId}`, {
      headers: { cookie: cookieA },
    }),
    200,
  );
  assert.deepEqual(oldVersionAgain.setting.params, MAGNETIC_A);
  const replayRestore = await json(
    await send(
      'POST',
      `/me/presets/${preset.id}/versions/${preset.versionId}/restore`,
      { expectedRevision: 3 },
      cookieA,
      { 'idempotency-key': 'preset-restore-v1' },
    ),
    201,
  );
  assert.deepEqual(replayRestore, restored);
  assert.equal(
    (await request(`/me/presets/${preset.id}`, { headers: { cookie: cookieA } })).status,
    200,
  );

  // Copy creates an independent private work with its own ID and title.
  const copy = await json(
    await send(
      'POST',
      `/me/presets/${preset.id}/copies`,
      { title: '后台 · 我的副本', expectedRevision: 4 },
      cookieA,
      { 'idempotency-key': 'preset-copy-1' },
    ),
    201,
  );
  assert.ok(copy.id !== preset.id);
  assert.equal(copy.sourceId, preset.id);
  assert.equal(copy.revision, 1);
  const copyDetail = await json(
    await request(`/me/presets/${copy.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(copyDetail.title, '后台 · 我的副本');
  assert.deepEqual(copyDetail.currentVersion.setting.params, MAGNETIC_A);
  assert.equal(copyDetail.versions.length, 1);

  // Collections hold default effects and fixed preset versions without duplicates.
  const addEffect = (expectedRevision, key) =>
    send(
      'POST',
      `/me/collections/${collection.id}/entries`,
      {
        expectedRevision,
        target: { kind: 'effect', slug: 'magnetic-button' },
        scene: '提交按钮',
      },
      cookieA,
      { 'idempotency-key': key },
    );
  await json(await addEffect(2, 'collection-add-effect'), 201);
  const duplicateEffect = await addEffect(3, 'collection-add-effect-duplicate');
  const duplicateEffectBody = await json(duplicateEffect, 409);
  assert.equal(duplicateEffectBody.message, 'DUPLICATE_ENTRY');
  let collectionDetail = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(collectionDetail.revision, 3);
  assert.equal(collectionDetail.currentVersion.entries.length, 2);
  assert.deepEqual(
    collectionDetail.currentVersion.entries[1].settings.params,
    Object.fromEntries(spec.params.map((param) => [param.key, param.default])),
  );
  assert.equal(collectionDetail.currentVersion.entries[0].updateAvailable, true);

  const presetTwo = await json(
    await send(
      'POST',
      '/me/presets',
      { ...basePreset, title: '第二份预设' },
      cookieA,
      { 'idempotency-key': 'preset-two-create' },
    ),
    201,
  );
  const presetTwoV2 = await json(
    await send(
      'POST',
      `/me/presets/${presetTwo.id}/versions`,
      {
        ...basePreset,
        title: '第二份预设 v2',
        params: { ...MAGNETIC_A, pull: 12 },
        expectedRevision: 1,
      },
      cookieA,
      { 'idempotency-key': 'preset-two-v2' },
    ),
    201,
  );
  const addPreset = (versionId, expectedRevision, key) =>
    send(
      'POST',
      `/me/collections/${collection.id}/entries`,
      {
        expectedRevision,
        target: { kind: 'preset', presetId: presetTwo.id, versionId },
        scene: '固定版本',
      },
      cookieA,
      { 'idempotency-key': key },
    );
  await json(await addPreset(presetTwo.versionId, 3, 'collection-add-p2-v1'), 201);
  await json(await addPreset(presetTwoV2.versionId, 4, 'collection-add-p2-v2'), 201);
  const duplicatePresetVersion = await addPreset(
    presetTwoV2.versionId,
    5,
    'collection-add-p2-v2-duplicate',
  );
  assert.equal(duplicatePresetVersion.status, 409);
  assert.equal((await json(duplicatePresetVersion, 409)).message, 'DUPLICATE_ENTRY');
  collectionDetail = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(collectionDetail.revision, 5);
  assert.equal(collectionDetail.currentVersion.entries.length, 4);
  const targetKeys = collectionDetail.currentVersion.entries.map((entry) => entry.targetKey);
  assert.equal(new Set(targetKeys).size, 4);
  assert.ok(
    collectionDetail.currentVersion.entries.some(
      (entry) => entry.target.presetId === presetTwo.id && entry.target.presetVersionId === presetTwo.versionId,
    ),
  );
  assert.ok(
    collectionDetail.currentVersion.entries.some(
      (entry) => entry.target.presetVersionId === presetTwoV2.versionId,
    ),
  );

  // Whole-order updates preserve entry identity and reject stale revisions.
  const beforeReorderKeys = collectionDetail.currentVersion.entries.map(
    (entry) => entry.entryKey,
  );
  const reorderPayload = {
    title: '结账页 · 重排',
    description: '调整顺序后的描述',
    tags: ['项目', '结账', '新版'],
    expectedRevision: 5,
    entries: [...collectionDetail.currentVersion.entries].reverse().map((entry) => ({
      entryKey: entry.entryKey,
      scene: entry.scene,
      target:
        entry.target.kind === 'effect'
          ? { kind: 'effect', slug: entry.target.slug }
          : {
              kind: 'preset',
              presetId: entry.target.presetId,
              versionId: entry.target.presetVersionId,
            },
    })),
  };
  const reordered = await json(
    await send('POST', `/me/collections/${collection.id}/versions`, reorderPayload, cookieA, {
      'idempotency-key': 'collection-reorder-v6',
    }),
    201,
  );
  assert.equal(reordered.revision, 6);
  assert.equal(reordered.versionNumber, 6);
  collectionDetail = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.deepEqual(
    collectionDetail.currentVersion.entries.map((entry) => entry.entryKey),
    [...beforeReorderKeys].reverse(),
  );
  assert.deepEqual(
    collectionDetail.currentVersion.entries.map((entry) => entry.position),
    [0, 1, 2, 3],
  );
  const oldCollectionVersion = await json(
    await request(`/me/works/${collection.id}/versions/${reordered.versionId}`, {
      headers: { cookie: cookieA },
    }),
    200,
  );
  assert.equal(oldCollectionVersion.number, 6);
  const versionFive = collectionDetail.versions.find((version) => version.number === 5);
  const beforeReorder = await json(
    await request(`/me/works/${collection.id}/versions/${versionFive.id}`, {
      headers: { cookie: cookieA },
    }),
    200,
  );
  assert.notDeepEqual(
    oldCollectionVersion.entries.map((entry) => entry.entryKey),
    beforeReorder.entries.map((entry) => entry.entryKey),
  );

  // Private notes are owner-only, stable across reorder/versioning, absent from copies.
  const noteEntryKey = collectionDetail.currentVersion.entries[0].entryKey;
  const savedNote = await json(
    await send(
      'PUT',
      `/me/works/${collection.id}/notes/${noteEntryKey}`,
      { text: '只给自己看的交付备注' },
      cookieA,
    ),
    200,
  );
  assert.equal(savedNote.text, '只给自己看的交付备注');
  collectionDetail = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(
    collectionDetail.currentVersion.entries.find((entry) => entry.entryKey === noteEntryKey).note,
    '只给自己看的交付备注',
  );
  const savedNoteHistory = await json(
    await request(`/me/works/${collection.id}/versions/${versionFive.id}`, {
      headers: { cookie: cookieA },
    }),
    200,
  );
  assert.equal('note' in savedNoteHistory.entries[0], false);
  const metadataOnlyUpdate = {
    title: '结账页 · 最终',
    description: '保留备注',
    tags: ['项目', '结账'],
    expectedRevision: 6,
    entries: reorderPayload.entries,
  };
  const metadataUpdate = await json(
    await send('POST', `/me/collections/${collection.id}/versions`, metadataOnlyUpdate, cookieA, {
      'idempotency-key': 'collection-metadata-v7',
    }),
    201,
  );
  assert.equal(metadataUpdate.revision, 7);
  collectionDetail = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(
    collectionDetail.currentVersion.entries.find((entry) => entry.entryKey === noteEntryKey).note,
    '只给自己看的交付备注',
  );
  const staleCollectionUpdate = await send(
    'POST',
    `/me/collections/${collection.id}/versions`,
    reorderPayload,
    cookieA,
    { 'idempotency-key': 'collection-stale-v5' },
  );
  const staleCollectionBody = await json(staleCollectionUpdate, 409);
  assert.deepEqual(
    {
      message: staleCollectionBody.message,
      resource: staleCollectionBody.resource,
      currentRevision: staleCollectionBody.currentRevision,
    },
    { message: 'REVISION_CONFLICT', resource: 'collection', currentRevision: 7 },
  );
  const noteList = await json(
    await request(`/me/works/${collection.id}/notes`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.ok(noteList.items.some((item) => item.entryKey === noteEntryKey));

  // Pagination uses a stable cursor without duplicates.
  const pageOne = await json(
    await request('/me/presets?limit=2', { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(pageOne.items.length, 2);
  assert.ok(pageOne.nextCursor);
  const pageTwo = await json(
    await request(`/me/presets?limit=2&cursor=${encodeURIComponent(pageOne.nextCursor)}`, {
      headers: { cookie: cookieA },
    }),
    200,
  );
  assert.ok(pageTwo.items.length >= 2);
  assert.equal(
    new Set([...pageOne.items, ...pageTwo.items].map((item) => item.id)).size,
    pageOne.items.length + pageTwo.items.length,
  );
  assert.equal((await request('/me/presets?limit=51', { headers: { cookie: cookieA } })).status, 400);
  assert.equal((await request('/me/works?kind=other', { headers: { cookie: cookieA } })).status, 400);

  // A second account can create its own private data; it is untouched by A's deletion.
  const bPreset = await json(
    await send('POST', '/me/presets', { ...basePreset, title: '乙的私有预设' }, cookieB, {
      'idempotency-key': 'b-private-preset',
    }),
    201,
  );
  assert.equal(
    (await request(`/me/presets/${bPreset.id}`, { headers: { cookie: cookieB } })).status,
    200,
  );

  // Delete impact and confirmations.
  const impact = await json(
    await request(`/me/presets/${preset.id}/impact`, { headers: { cookie: cookieA } }),
    200,
  );
  assert.equal(impact.kind, 'preset');
  assert.equal(impact.revision, 4);
  assert.equal(impact.affectedCollections.length, 1);
  assert.equal(impact.affectedCollections[0].id, collection.id);
  assert.equal(impact.affectedCollections[0].entries, 1);
  const staleDelete = await request(
    `/me/presets/${preset.id}?expectedRevision=1`,
    { method: 'DELETE', headers: { cookie: cookieA } },
  );
  assert.equal((await json(staleDelete, 409)).currentRevision, 4);
  const deleted = await request(`/me/presets/${preset.id}?expectedRevision=4`, {
    method: 'DELETE',
    headers: { cookie: cookieA },
  });
  await json(deleted, 200);
  assert.equal(
    (await request(`/me/presets/${preset.id}`, { headers: { cookie: cookieA } })).status,
    404,
  );
  assert.equal(await db.workVersion.count({ where: { workId: preset.id } }), 0);
  collectionDetail = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  const deletedReference = collectionDetail.currentVersion.entries.find(
    (entry) => entry.settings.title === '后台 · 轻吸附',
  );
  assert.ok(deletedReference);
  assert.equal(deletedReference.available, false);
  assert.equal(deletedReference.unavailableReason, 'PRESET_DELETED');
  assert.deepEqual(deletedReference.settings.params, MAGNETIC_A);
  assert.equal(collectionDetail.currentVersion.entries.length, 4);
  const preservedPayload = {
    title: collectionDetail.title,
    description: collectionDetail.description,
    tags: collectionDetail.tags,
    expectedRevision: 7,
    entries: collectionDetail.currentVersion.entries.map((entry) => ({
      entryKey: entry.entryKey,
      scene: entry.scene,
      target:
        !entry.available
          ? { kind: "placeholder" }
          : entry.target.kind === "effect"
            ? { kind: "effect", slug: entry.target.slug }
            : {
                kind: "preset",
                presetId: entry.target.presetId,
                versionId: entry.target.presetVersionId,
              },
    })),
  };
  const preserved = await json(
    await send('POST', `/me/collections/${collection.id}/versions`, preservedPayload, cookieA, {
      'idempotency-key': 'collection-preserve-placeholder',
    }),
    201,
  );
  assert.equal(preserved.revision, 8);
  collectionDetail = await json(
    await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } }),
    200,
  );
  const preservedPlaceholder = collectionDetail.currentVersion.entries.find(
    (entry) => entry.settings.title === '后台 · 轻吸附',
  );
  assert.equal(preservedPlaceholder.available, false);
  assert.deepEqual(preservedPlaceholder.settings.params, MAGNETIC_A);
  assert.equal(collectionDetail.currentVersion.entries.length, 4);
  const collectionDelete = await request(
    `/me/collections/${collection.id}?expectedRevision=8`,
    { method: 'DELETE', headers: { cookie: cookieA } },
  );
  await json(collectionDelete, 200);
  assert.equal(
    (await request(`/me/collections/${collection.id}`, { headers: { cookie: cookieA } })).status,
    404,
  );
  // Deleting a collection never removes source presets or reactions.
  assert.equal(
    (await request(`/me/presets/${presetTwo.id}`, { headers: { cookie: cookieA } })).status,
    200,
  );
  assert.equal(
    (await request(`/me/presets/${copy.id}`, { headers: { cookie: cookieA } })).status,
    200,
  );
  assert.equal(
    (await db.effectFavorite.findUniqueOrThrow({
      where: { userId_slug: { userId: userA.id, slug: 'magnetic-button' } },
    })).createdAt.toISOString(),
    favoriteCreatedAt,
  );
  assert.equal(
    (await db.effectLike.findUniqueOrThrow({
      where: { userId_slug: { userId: userA.id, slug: 'magnetic-button' } },
    })).createdAt.toISOString(),
    likeCreatedAt,
  );
  assert.equal(await db.effectFavorite.count({ where: { userId: userA.id } }), 1);
  assert.equal(await db.effectLike.count({ where: { userId: userA.id } }), 1);

  // Account deletion cascades private assets and idempotency records only.
  const codeResponse = await send(
    'POST',
    '/auth/delete/code',
    { currentPassword: password },
    cookieA,
  );
  await json(codeResponse, 200);
  assert.equal(sentCodes.length, 1);
  assert.equal(sentCodes[0].purpose, 'delete_account');
  const deleteAccountResponse = await send(
    'POST',
    '/auth/delete',
    { code: sentCodes[0].code, currentPassword: password },
    cookieA,
  );
  await json(deleteAccountResponse, 200);
  assert.equal(await db.user.count({ where: { id: userA.id } }), 0);
  assert.equal(await db.work.count({ where: { ownerId: userA.id } }), 0);
  assert.equal(await db.workVersion.count({ where: { work: { ownerId: userA.id } } }), 0);
  assert.equal(await db.privateNote.count({ where: { ownerId: userA.id } }), 0);
  assert.equal(await db.assetIdempotency.count({ where: { userId: userA.id } }), 0);
  assert.equal(await db.effectFavorite.count({ where: { userId: userA.id } }), 0);
  assert.equal(await db.effectLike.count({ where: { userId: userA.id } }), 0);
  assert.equal(await db.user.count({ where: { id: userB.id } }), 1);
  assert.equal(
    (await request(`/me/presets/${bPreset.id}`, { headers: { cookie: cookieB } })).status,
    200,
  );
  assert.equal(
    await db.effectFavorite.count({ where: { userId: userB.id, slug: 'spotlight-card' } }),
    1,
  );
  assert.equal(
    (await request('/me/presets', { headers: { cookie: cookieA } })).status,
    401,
  );

  // asset page filter: private routes are excluded from first-party analytics.
  const pageview = await send('POST', '/analytics/pageview', {
    eventId: randomUUID(),
    visitorId: randomUUID(),
    sessionId: randomUUID(),
    path: `/me/presets/${bPreset.id}`,
    width: 390,
  });
  assert.equal(pageview.status, 202);
  assert.equal((await readJson(pageview)).ignored, true);
  assert.equal(
    await db.pageViewEvent.count({ where: { pagePath: { startsWith: '/me' } } }),
    0,
  );

  // Server feature switch takes effect without touching existing public features.
  process.env.FEATURE_ASSETS = 'false';
  const disabledConfig = await request('/assets/config');
  assert.equal((await json(disabledConfig, 200)).assets, false);
  const disabledList = await request('/me/works', { headers: { cookie: cookieB } });
  const disabledListBody = await json(disabledList, 403);
  assert.equal(disabledListBody.message, 'ASSETS_DISABLED');
  assert.equal((await request('/assets/specs/magnetic-button')).status, 403);
  assert.equal(
    (await request('/effects/magnetic-button/reactions', { headers: { cookie: cookieB } })).status,
    200,
  );
  const disabledCreate = await send(
    'POST',
    '/me/presets',
    basePreset,
    cookieB,
    { 'idempotency-key': 'disabled-create' },
  );
  assert.equal(disabledCreate.status, 403);
  process.env.FEATURE_ASSETS = 'true';
  assert.equal(
    (await request('/me/works', { headers: { cookie: cookieB } })).status,
    200,
  );
});
