const assert = require('node:assert/strict');
const { createHash, randomUUID } = require('node:crypto');
const test = require('node:test');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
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

const MAGNETIC = {
  radius: 140,
  pull: 8,
  stiffness: 260,
  damping: 20,
  scale: 1.03,
  glow: false,
};

test('M2 identity, visibility, links, remix, reports, moderation and deletion', async (t) => {
  const fixture = createAssetsTestDb('community-api-');
  const previousEnv = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    MAIL_PROVIDER: process.env.MAIL_PROVIDER,
    FEATURE_ASSETS: process.env.FEATURE_ASSETS,
    FEATURE_SHARING: process.env.FEATURE_SHARING,
    FEATURE_COMMUNITY: process.env.FEATURE_COMMUNITY,
  };
  process.env.DATABASE_URL = fixture.url;
  process.env.JWT_SECRET = 'test-community-secret';
  process.env.MAIL_PROVIDER = 'log';
  process.env.FEATURE_ASSETS = 'true';
  process.env.FEATURE_SHARING = 'true';
  process.env.FEATURE_COMMUNITY = 'true';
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
  const get = (path, cookie) =>
    request(path, { headers: cookie ? { cookie } : {} });

  const password = 'CommunityPass-12345';
  const passwordHash = await bcrypt.hash(password, 4);
  const stamp = randomUUID().slice(0, 6);
  const userA = await db.user.create({
    data: {
      email: `alice-${stamp}@example.com`,
      password: passwordHash,
      name: 'Alice',
      avatarUrl: 'https://cdn.example.com/alice.png',
    },
  });
  const userB = await db.user.create({
    data: {
      email: `bob-${stamp}@example.com`,
      password: passwordHash,
      name: 'Bob',
    },
  });
  const userC = await db.user.create({
    data: {
      email: `carol-${stamp}@example.com`,
      password: passwordHash,
      name: 'Carol',
    },
  });
  const racer1 = await db.user.create({
    data: { email: `racer1-${stamp}@example.com`, password: passwordHash },
  });
  const racer2 = await db.user.create({
    data: { email: `racer2-${stamp}@example.com`, password: passwordHash },
  });
  const admin = await db.user.create({
    data: {
      email: `admin-${stamp}@example.com`,
      password: passwordHash,
      isAdmin: true,
    },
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
  const cookieC = await login(userC.email);
  const cookieR1 = await login(racer1.email);
  const cookieR2 = await login(racer2.email);
  const cookieAdmin = await login(admin.email);

  const mail = app.get(MailService);
  const sentCodes = [];
  mail.sendVerificationCode = async (email, code, purpose) => {
    sentCodes.push({ email, code, purpose });
  };

  // M1 baseline stays intact and config exposes the two new switches.
  const config = await json(await get('/assets/config'), 200);
  assert.deepEqual(config, { assets: true, sharing: true, community: true });
  await db.effectFavorite.create({
    data: { userId: userB.id, slug: 'magnetic-button' },
  });
  const favoriteBefore = await db.effectFavorite.count({
    where: { userId: userB.id },
  });

  // -------------------------------------------------------------------------
  // T06 public identity
  // -------------------------------------------------------------------------
  const beforeProfile = await json(await get('/me/profile', cookieA), 200);
  assert.equal(beforeProfile.profile, null);
  assert.equal((await get('/profiles/alice', null)).status, 404);
  const reserved = await send(
    'PUT',
    '/me/profile',
    { handle: 'admin' },
    cookieR1,
  );
  assert.equal(reserved.status, 409);
  assert.equal((await json(reserved, 409)).message, 'HANDLE_RESERVED');
  const invalidHandle = await send(
    'PUT',
    '/me/profile',
    { handle: '1bad' },
    cookieR1,
  );
  assert.equal(invalidHandle.status, 400);
  assert.equal((await json(invalidHandle, 400)).message, 'HANDLE_INVALID');

  const race = await Promise.all([
    send(
      'PUT',
      '/me/profile',
      { handle: 'Race_Studio', displayName: 'Racer one' },
      cookieR1,
    ),
    send(
      'PUT',
      '/me/profile',
      { handle: 'race_studio', displayName: 'Racer two' },
      cookieR2,
    ),
  ]);
  assert.deepEqual(race.map((response) => response.status).sort(), [200, 409]);
  const raceLoser = race.find((response) => response.status === 409);
  assert.equal((await json(raceLoser, 409)).message, 'HANDLE_TAKEN');
  assert.equal(
    await db.creatorProfile.count({ where: { handle: 'race_studio' } }),
    1,
  );
  const loserCookie = race[0].status === 409 ? cookieR1 : cookieR2;
  const loserMine = await json(await get('/me/profile', loserCookie), 200);
  assert.equal(loserMine.profile, null);

  const createdProfile = await json(
    await send(
      'PUT',
      '/me/profile',
      {
        handle: '@Alice',
        displayName: '林',
        bio: '做后台与结算体验',
        coverKey: 'aurora',
        githubUrl: 'https://github.com/alice',
        websiteUrl: 'https://alice.example.com',
        useAccountAvatar: true,
      },
      cookieA,
    ),
    200,
  );
  assert.equal(createdProfile.profile.handle, 'alice');
  assert.equal(createdProfile.profile.status, 'active');
  assert.equal(createdProfile.profile.revision, 1);
  const immutable = await send(
    'PUT',
    '/me/profile',
    { handle: 'alice2', expectedRevision: 1 },
    cookieA,
  );
  assert.equal(immutable.status, 409);
  assert.equal((await json(immutable, 409)).message, 'HANDLE_IMMUTABLE');
  const staleProfile = await send(
    'PUT',
    '/me/profile',
    { bio: 'stale', expectedRevision: 99 },
    cookieA,
  );
  assert.equal(staleProfile.status, 409);
  assert.equal((await json(staleProfile, 409)).message, 'REVISION_CONFLICT');
  const badUrl = await send(
    'PUT',
    '/me/profile',
    { websiteUrl: 'http://insecure.example.com', expectedRevision: 1 },
    cookieA,
  );
  assert.equal(badUrl.status, 400);

  const publicProfile = await json(await get('/profiles/alice'), 200);
  assert.deepEqual(
    Object.keys(publicProfile).sort(),
    [
      'avatarUrl',
      'bio',
      'coverKey',
      'displayName',
      'handle',
      'links',
      'workCount',
      'works',
    ].sort(),
  );
  assert.equal(publicProfile.avatarUrl, 'https://cdn.example.com/alice.png');
  assert.equal(publicProfile.works.length, 0);
  const publicProfileText = JSON.stringify(publicProfile);
  assert.ok(!publicProfileText.includes(userA.email));
  assert.ok(!publicProfileText.includes(userA.id));
  assert.ok(!publicProfileText.includes('isAdmin'));
  assert.ok(!publicProfileText.includes('userId'));
  assert.ok(!publicProfileText.includes('githubId'));

  process.env.FEATURE_SHARING = 'false';
  assert.equal((await get('/profiles/alice')).status, 404);
  const disabledEdit = await send(
    'PUT',
    '/me/profile',
    { bio: 'x', expectedRevision: 1 },
    cookieA,
  );
  assert.equal(disabledEdit.status, 403);
  assert.equal((await json(disabledEdit, 403)).message, 'SHARING_DISABLED');
  process.env.FEATURE_SHARING = 'true';
  // A private preset needs no public profile at all.
  const presetSpec = await json(await get('/assets/specs/magnetic-button'), 200);
  const presetBody = (title, params) => ({
    title,
    description: `${title} 说明`,
    tags: ['按钮', '后台'],
    target: {
      kind: 'catalog',
      slug: 'magnetic-button',
      specRef: presetSpec.specRef,
    },
    params,
    stack: 'vue',
    variant: 'compact',
    promptLang: 'zh',
  });
  const createPreset = async (cookie, title, params, key = randomUUID()) => {
    const response = await send(
      'POST',
      '/me/presets',
      presetBody(title, params),
      cookie,
      { 'idempotency-key': key },
    );
    return json(response, 201);
  };
  const workDetail = (id, cookie) => get(`/me/works/${id}`, cookie);
  const publish = async (id, cookie, extra = {}, key = randomUUID()) => {
    const detail = await json(await workDetail(id, cookie), 200);
    const response = await send(
      'POST',
      `/me/works/${id}/publish`,
      {
        expectedRevision: detail.revision,
        versionId: detail.currentVersion.id,
        licenseRef: 'fc-remix-attribution',
        confirm: true,
        ...extra,
      },
      cookie,
      { 'idempotency-key': key },
    );
    return response;
  };

  // -------------------------------------------------------------------------
  // T07 / Q08 unlisted collection share with one public and one private preset
  // -------------------------------------------------------------------------
  const presetA = await createPreset(cookieA, '公开 A', MAGNETIC);
  const previewA = await json(
    await get(`/me/works/${presetA.id}/publish-preview`, cookieA),
    200,
  );
  assert.equal(previewA.eligible, true);
  assert.equal(previewA.profileHandle, 'alice');
  const publishAKey = 'publish-a-v1';
  const publishABody = {
    expectedRevision: previewA.revision,
    versionId: previewA.versionId,
    licenseRef: 'fc-remix-attribution',
    confirm: true,
  };
  const publishedA = await json(
    await send(
      'POST',
      `/me/works/${presetA.id}/publish`,
      publishABody,
      cookieA,
      { 'idempotency-key': publishAKey },
    ),
    201,
  );
  assert.equal(publishedA.visibility, 'public');
  assert.equal(publishedA.revision, 2);
  const publishReplay = await json(
    await send(
      'POST',
      `/me/works/${presetA.id}/publish`,
      publishABody,
      cookieA,
      { 'idempotency-key': publishAKey },
    ),
    201,
  );
  assert.deepEqual(publishReplay, publishedA);
  assert.equal(
    await db.distribution.count({ where: { workId: presetA.id } }),
    1,
  );
  const publishConflict = await send(
    'POST',
    `/me/works/${presetA.id}/publish`,
    { ...publishABody, licenseRef: 'all-rights-reserved' },
    cookieA,
    { 'idempotency-key': publishAKey },
  );
  assert.equal(publishConflict.status, 409);
  assert.equal((await json(publishConflict, 409)).message, 'IDEMPOTENCY_CONFLICT');

  const presetB = await createPreset(cookieA, '私密 B', {
    ...MAGNETIC,
    radius: 120,
  });
  const updateB2 = await json(
    await send(
      'POST',
      `/me/presets/${presetB.id}/versions`,
      {
        ...presetBody('私密 B', { ...MAGNETIC, radius: 130 }),
        expectedRevision: 1,
      },
      cookieA,
      { 'idempotency-key': 'b-v2' },
    ),
    201,
  );
  assert.equal(updateB2.visibility, 'private');
  const b2VersionId = updateB2.versionId;
  const collection = await json(
    await send(
      'POST',
      '/me/collections',
      {
        title: '结账页',
        description: '提交与纠错的一组交互',
        tags: ['项目', '结账'],
        entries: [
          {
            target: {
              kind: 'preset',
              presetId: presetA.id,
              versionId: presetA.versionId,
            },
          },
          {
            target: {
              kind: 'preset',
              presetId: presetB.id,
              versionId: b2VersionId,
            },
            scene: '支付提交',
          },
        ],
      },
      cookieA,
      { 'idempotency-key': 'collection-share' },
    ),
    201,
  );
  const collectionDetail = await json(
    await workDetail(collection.id, cookieA),
    200,
  );
  assert.equal(collectionDetail.currentVersion.entries.length, 2);
  const entryA = collectionDetail.currentVersion.entries[0];
  const entryB = collectionDetail.currentVersion.entries[1];
  assert.equal(entryA.title, '公开 A');
  assert.equal(entryB.title, '私密 B');
  assert.equal(entryB.settings.params.radius, 130);
  const noteText = 'PRIVATE-NOTE-ZYZ-9';
  await json(
    await send(
      'PUT',
      `/me/works/${collection.id}/notes/${entryB.entryKey}`,
      { text: noteText },
      cookieA,
    ),
    200,
  );
  assert.equal((await get(`/works/${collection.id}`)).status, 404);
  const shareMeta = await json(
    await get(`/me/works/${collection.id}/shares`, cookieA),
    200,
  );
  assert.equal(shareMeta.visibility, 'private');
  assert.deepEqual(shareMeta.items, []);

  const share1 = await json(
    await send(
      'POST',
      `/me/works/${collection.id}/shares`,
      { versionId: collection.versionId, expiresInDays: 7 },
      cookieA,
    ),
    201,
  );
  assert.deepEqual(share1.approvedEntryKeys, []);
  assert.equal(share1.path, `/s#${share1.token}`);
  assert.equal(share1.workVisibility, 'unlisted');
  const grant1 = await db.shareGrant.findUnique({ where: { id: share1.id } });
  assert.equal(
    grant1.tokenDigest,
    createHash('sha256').update(share1.token).digest('hex'),
  );
  assert.notEqual(grant1.tokenDigest, share1.token);
  const view1 = await json(
    await send('POST', '/shares/resolve', { token: share1.token }),
    200,
  );
  assert.equal(view1.mode, 'share');
  assert.equal(view1.kind, 'collection');
  assert.equal(view1.versionNumber, 1);
  assert.equal(view1.canCopyPrompt, true);
  assert.equal(view1.canSaveToSpace, false);
  assert.equal(view1.canRemix, false);
  assert.equal(view1.entries.length, 1);
  assert.equal(view1.entries[0].key, entryA.entryKey);
  assert.equal(view1.entries[0].setting.params.radius, 140);
  assert.ok(view1.expiresAt);
  const view1Text = JSON.stringify(view1);
  assert.ok(!view1Text.includes(noteText));
  assert.ok(!view1Text.includes(userA.email));
  assert.ok(!view1Text.includes('presetId'));
  assert.ok(!view1Text.includes('targetWorkId'));
  assert.equal((await get(`/works/${collection.id}`)).status, 404);
  const unlistedList = await json(await get('/works?kind=collection'), 200);
  assert.ok(!unlistedList.items.some((item) => item.id === collection.id));

  const share2 = await json(
    await send(
      'POST',
      `/me/works/${collection.id}/shares`,
      {
        versionId: collection.versionId,
        expiresInDays: 1,
        entryKeys: [entryB.entryKey],
      },
      cookieA,
    ),
    201,
  );
  assert.deepEqual(share2.approvedEntryKeys, [entryB.entryKey]);
  const view2 = await json(
    await send('POST', '/shares/resolve', { token: share2.token }),
    200,
  );
  assert.equal(view2.entries.length, 2);
  assert.equal(view2.entries[1].key, entryB.entryKey);
  assert.equal(view2.entries[1].setting.params.radius, 130);
  assert.equal(view2.entries[1].title, '私密 B');
  assert.equal(view2.entries[1].scene, '支付提交');
  const view2Text = JSON.stringify(view2);
  assert.ok(!view2Text.includes(noteText));
  assert.ok(!view2Text.includes('presetId'));
  assert.ok(!view2Text.includes('versionId'));

  // Editing B to v3 must not leak into the fixed share (still v2).
  const updateB3 = await json(
    await send(
      'POST',
      `/me/presets/${presetB.id}/versions`,
      {
        ...presetBody('私密 B', { ...MAGNETIC, radius: 140 }),
        expectedRevision: 2,
      },
      cookieA,
      { 'idempotency-key': 'b-v3' },
    ),
    201,
  );
  assert.equal(updateB3.versionNumber, 3);
  const fixedView = await json(
    await send('POST', '/shares/resolve', { token: share2.token }),
    200,
  );
  assert.equal(fixedView.entries.length, 2);
  assert.equal(fixedView.entries[1].setting.params.radius, 130);
  assert.equal(
    (await get(`/me/presets/${presetB.id}`, cookieB)).status,
    404,
  );
  // Another account cannot rotate or revoke A's link.
  assert.equal(
    (await send('POST', `/me/shares/${share2.id}/rotate`, {}, cookieB)).status,
    404,
  );
  assert.equal(
    (await send('DELETE', `/me/shares/${share2.id}`, undefined, cookieB)).status,
    404,
  );

  // Single-item revocation leaves the public A entry in place.
  await json(
    await send(
      'DELETE',
      `/me/shares/${share2.id}/entries/${entryB.entryKey}`,
      undefined,
      cookieA,
    ),
    200,
  );
  const afterItemRevoke = await json(
    await send('POST', '/shares/resolve', { token: share2.token }),
    200,
  );
  assert.equal(afterItemRevoke.entries.length, 1);
  assert.equal(afterItemRevoke.entries[0].key, entryA.entryKey);

  // Rotation invalidates the old token; the new token is only returned once.
  const rotationKey = 'rotate-share-2';
  const rotated = await json(
    await send(
      'POST',
      `/me/shares/${share2.id}/rotate`,
      { expiresInDays: 30 },
      cookieA,
      { 'idempotency-key': rotationKey },
    ),
    200,
  );
  const rotatedAgain = await json(
    await send(
      'POST',
      `/me/shares/${share2.id}/rotate`,
      { expiresInDays: 30 },
      cookieA,
      { 'idempotency-key': rotationKey },
    ),
    200,
  );
  // Share rotation is not idempotent: credentials never enter replay storage.
  assert.notEqual(rotated.token, rotatedAgain.token);
  assert.equal(
    await db.assetIdempotency.count({
      where: { action: { contains: 'share' } },
    }),
    0,
  );
  assert.equal(
    (await send('POST', '/shares/resolve', { token: share2.token })).status,
    404,
  );
  const newToken = rotatedAgain.token;
  const afterRotate = await json(
    await send('POST', '/shares/resolve', { token: newToken }),
    200,
  );
  assert.equal(afterRotate.entries.length, 1);
  const shareList = await json(
    await get(`/me/works/${collection.id}/shares`, cookieA),
    200,
  );
  const shareListText = JSON.stringify(shareList);
  assert.ok(!shareListText.includes(share1.token));
  assert.ok(!shareListText.includes(newToken));
  assert.ok(!shareListText.includes('tokenDigest'));

  // Revoke one link, then let the other expire. With no active link the work
  // returns to private.
  await json(
    await send('DELETE', `/me/shares/${share1.id}`, undefined, cookieA),
    200,
  );
  assert.equal(
    (await send('POST', '/shares/resolve', { token: share1.token })).status,
    404,
  );
  const rotateRevoked = await send(
    'POST',
    `/me/shares/${share1.id}/rotate`,
    {},
    cookieA,
  );
  assert.equal(rotateRevoked.status, 409);
  assert.equal((await json(rotateRevoked, 409)).message, 'SHARE_REVOKED');
  await db.shareGrant.update({
    where: { id: share2.id },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  assert.equal(
    (await send('POST', '/shares/resolve', { token: newToken })).status,
    404,
  );
  const afterExpiry = await json(
    await get(`/me/works/${collection.id}/shares`, cookieA),
    200,
  );
  assert.equal(afterExpiry.visibility, 'private');
  assert.equal(afterExpiry.revision, 3);
  const sharePublic = await send(
    'POST',
    `/me/works/${presetA.id}/shares`,
    { expiresInDays: 7 },
    cookieA,
  );
  assert.equal(sharePublic.status, 409);
  assert.equal((await json(sharePublic, 409)).message, 'WORK_IS_PUBLIC');
  const badToken = await send('POST', '/shares/resolve', {
    token: 'x'.repeat(43),
  });
  assert.equal(badToken.status, 404);
  assert.equal((await json(badToken, 404)).message, 'WORK_UNAVAILABLE');
  assert.match(
    (await send('POST', '/shares/resolve', { token: share1.token })).headers.get(
      'cache-control',
    ),
    /private, no-store/,
  );

  // -------------------------------------------------------------------------
  // T08 publishing, draft isolation, withdrawal and remix
  // -------------------------------------------------------------------------
  const revokedShareOnly = await createPreset(cookieA, '仅链接测试', MAGNETIC);
  const sharedOnlyKey = 'share-only-key';
  const onlyShare1 = await json(
    await send(
      'POST',
      `/me/works/${revokedShareOnly.id}/shares`,
      { expiresInDays: 7 },
      cookieA,
      { 'idempotency-key': sharedOnlyKey },
    ),
    201,
  );
  const onlyShare2 = await json(
    await send(
      'POST',
      `/me/works/${revokedShareOnly.id}/shares`,
      { expiresInDays: 7 },
      cookieA,
      { 'idempotency-key': sharedOnlyKey },
    ),
    201,
  );
  assert.notEqual(onlyShare1.token, onlyShare2.token);
  assert.equal(
    await db.assetIdempotency.count({ where: { action: { contains: 'share' } } }),
    0,
  );

  const publishB1 = await json(await publish(presetB.id, cookieA, {
    licenseRef: 'all-rights-reserved',
  }), 201);
  assert.equal(publishB1.visibility, 'public');
  assert.equal(publishB1.versionNumber, 3);
  const publicB1 = await json(await get(`/works/${presetB.id}`), 200);
  assert.equal(publicB1.versionNumber, 3);
  assert.equal(publicB1.licenseRef, 'all-rights-reserved');
  assert.equal(publicB1.remixAllowed, false);
  assert.equal(publicB1.setting.params.radius, 140);
  assert.equal(publicB1.source, null);

  // Draft v4 is private while the public page remains on v3.
  const updateB4 = await send(
    'POST',
    `/me/presets/${presetB.id}/versions`,
    {
      ...presetBody('私密 B', { ...MAGNETIC, radius: 150 }),
      expectedRevision: publishB1.revision,
    },
    cookieA,
    { 'idempotency-key': 'b-v4' },
  );
  const b4 = await json(updateB4, 201);
  assert.equal(b4.visibility, 'public');
  const detailB4 = await json(await workDetail(presetB.id, cookieA), 200);
  assert.equal(detailB4.visibility, 'public');
  assert.equal(detailB4.publishedVersionNumber, 3);
  assert.equal(detailB4.hasUnpublishedChanges, true);
  assert.equal(detailB4.currentVersion.number, 4);
  assert.equal(detailB4.currentVersion.setting.params.radius, 150);
  const stillPublicB = await json(await get(`/works/${presetB.id}`), 200);
  assert.equal(stillPublicB.versionNumber, 3);
  assert.equal(stillPublicB.setting.params.radius, 140);
  assert.ok(!JSON.stringify(stillPublicB).includes('150'));

  const updatePublicCollection = await json(
    await send(
      'POST',
      `/me/collections/${collection.id}/versions`,
      {
        title: '结账页',
        description: '提交与纠错的一组交互',
        tags: ['项目', '结账'],
        expectedRevision: afterExpiry.revision,
        entries: [
          {
            entryKey: entryA.entryKey,
            target: { kind: 'effect', slug: 'magnetic-button' },
          },
        ],
      },
      cookieA,
      { 'idempotency-key': 'collection-version-2' },
    ),
    201,
  );
  assert.equal(updatePublicCollection.visibility, 'private');

  // Publish v4, then withdrawal returns the work to private with no auto-republish.
  await json(await publish(presetB.id, cookieA, {
    licenseRef: 'all-rights-reserved',
  }), 201);
  const publicB4 = await json(await get(`/works/${presetB.id}`), 200);
  assert.equal(publicB4.versionNumber, 4);
  assert.equal(publicB4.setting.params.radius, 150);
  const detailBeforeWithdraw = await json(
    await workDetail(presetB.id, cookieA),
    200,
  );
  const withdrawn = await json(
    await send(
      'POST',
      `/me/works/${presetB.id}/withdraw`,
      { expectedRevision: detailBeforeWithdraw.revision },
      cookieA,
    ),
    200,
  );
  assert.equal(withdrawn.visibility, 'private');
  assert.equal((await get(`/works/${presetB.id}`)).status, 404);
  const listAfterWithdraw = await json(await get('/works?kind=preset'), 200);
  assert.ok(!listAfterWithdraw.items.some((item) => item.id === presetB.id));
  const profileAfterWithdraw = await json(await get('/profiles/alice'), 200);
  assert.equal(
    profileAfterWithdraw.works.some((item) => item.id === presetB.id),
    false,
  );
  const detailWithdrawn = await json(
    await workDetail(presetB.id, cookieA),
    200,
  );
  assert.equal(detailWithdrawn.visibility, 'private');
  assert.equal(detailWithdrawn.publishedVersionId, null);
  assert.equal(detailWithdrawn.currentVersion.number, 4);
  assert.equal(detailWithdrawn.currentVersion.setting.params.radius, 150);
  await json(await publish(presetB.id, cookieA, {
    licenseRef: 'all-rights-reserved',
  }), 201);
  assert.equal((await json(await get(`/works/${presetB.id}`), 200)).versionNumber, 4);

  // All-rights-reserved presets cannot be copied; anonymous copy is rejected.
  const deniedCopy = await send(
    'POST',
    `/works/${presetB.id}/copies`,
    {},
    cookieC,
    { 'idempotency-key': 'copy-denied' },
  );
  assert.equal(deniedCopy.status, 403);
  assert.equal((await json(deniedCopy, 403)).message, 'REMIX_NOT_ALLOWED');
  assert.equal(
    (await send('POST', `/works/${presetB.id}/copies`, {}, null, {
      'idempotency-key': 'copy-anon',
    })).status,
    401,
  );
  assert.equal(
    await db.work.count({ where: { ownerId: userC.id } }),
    0,
  );

  // A remix-licensed public preset produces an independent private copy.
  const copyResponse = await send(
    'POST',
    `/works/${presetA.id}/copies`,
    { title: '我的改编' },
    cookieC,
    { 'idempotency-key': 'copy-remix-c' },
  );
  const copiedPreset = await json(copyResponse, 201);
  assert.equal(copiedPreset.kind, 'preset');
  assert.equal(copiedPreset.visibility, 'private');
  assert.equal(copiedPreset.sourceId, presetA.id);
  assert.equal(copiedPreset.sourceVersionId, presetA.versionId);
  const copiedPresetReplay = await json(
    await send(
      'POST',
      `/works/${presetA.id}/copies`,
      { title: '我的改编' },
      cookieC,
      { 'idempotency-key': 'copy-remix-c' },
    ),
    201,
  );
  assert.deepEqual(copiedPresetReplay, copiedPreset);
  assert.equal(
    await db.work.count({ where: { ownerId: userC.id } }),
    1,
  );
  const copiedDetail = await json(
    await workDetail(copiedPreset.id, cookieC),
    200,
  );
  assert.equal(copiedDetail.sourceChain[0].available, true);
  assert.equal(copiedDetail.sourceChain[0].handle, 'alice');
  assert.equal(copiedDetail.currentVersion.sourceVersionId, presetA.versionId);
  assert.equal(copiedDetail.currentVersion.rootRef, presetA.id);
  assert.equal(
    copiedDetail.currentVersion.sourceLicenseRef,
    'fc-remix-attribution',
  );
  const blockerPreview = await json(
    await get(`/me/works/${copiedPreset.id}/publish-preview`, cookieC),
    200,
  );
  assert.ok(
    blockerPreview.blockers.some((item) => item.code === 'PROFILE_REQUIRED'),
  );
  assert.equal(blockerPreview.eligible, false);
  const blockedPublish = await publish(copiedPreset.id, cookieC, {
    changeNote: '调整参数',
  });
  assert.equal(blockedPublish.status, 409);
  assert.equal((await json(blockedPublish, 409)).message, 'PROFILE_REQUIRED');

  // C opens a profile and edits the remix; lineage follows each new version.
  await json(
    await send(
      'PUT',
      '/me/profile',
      { handle: 'carol', displayName: 'Carol', bio: '交互设计' },
      cookieC,
    ),
    200,
  );
  const remixV2 = await json(
    await send(
      'POST',
      `/me/presets/${copiedPreset.id}/versions`,
      {
        ...presetBody('我的改编', { ...MAGNETIC, radius: 100 }),
        expectedRevision: 1,
      },
      cookieC,
      { 'idempotency-key': 'remix-v2' },
    ),
    201,
  );
  const remixDetail = await json(
    await workDetail(copiedPreset.id, cookieC),
    200,
  );
  assert.equal(remixDetail.currentVersion.sourceVersionId, presetA.versionId);
  assert.equal(remixDetail.currentVersion.rootRef, presetA.id);
  assert.equal(
    remixDetail.currentVersion.sourceLicenseRef,
    'fc-remix-attribution',
  );
  const missingNote = await publish(copiedPreset.id, cookieC, {
    licenseRef: 'fc-remix-attribution',
  });
  assert.equal(missingNote.status, 400);
  assert.equal((await json(missingNote, 400)).message, 'CHANGE_NOTE_REQUIRED');
  const publishedRemix = await json(
    await publish(copiedPreset.id, cookieC, {
      licenseRef: 'fc-remix-attribution',
      changeNote: '收窄吸附范围',
    }),
    201,
  );
  assert.equal(publishedRemix.visibility, 'public');
  const publicRemix = await json(await get(`/works/${copiedPreset.id}`), 200);
  assert.equal(publicRemix.versionNumber, 2);
  assert.equal(publicRemix.changeNote, undefined);
  assert.equal(publicRemix.source.available, true);
  assert.equal(publicRemix.source.handle, 'alice');
  assert.equal(publicRemix.source.versionNumber, 1);
  assert.equal(publicRemix.author.handle, 'carol');
  assert.ok(!JSON.stringify(publicRemix).includes(userC.email));

  // The original author updates A. C's copy survives and its unavailable source
  // placeholder no longer echoes A's title or handle.
  const presetADetail1 = await json(await workDetail(presetA.id, cookieA), 200);
  await json(
    await send(
      'POST',
      `/me/presets/${presetA.id}/versions`,
      {
        ...presetBody('公开 A', { ...MAGNETIC, radius: 160 }),
        expectedRevision: presetADetail1.revision,
      },
      cookieA,
      { 'idempotency-key': 'a-v2' },
    ),
    201,
  );
  await json(await publish(presetA.id, cookieA, { licenseRef: 'fc-remix-attribution' }), 201);
  const publicAdV2 = await json(await get(`/works/${presetA.id}`), 200);
  assert.equal(publicAdV2.versionNumber, 2);
  assert.equal(publicAdV2.setting.params.radius, 160);
  const publicRemixAfterSourceUpdate = await json(
    await get(`/works/${copiedPreset.id}`),
    200,
  );
  assert.equal(publicRemixAfterSourceUpdate.setting.params.radius, 100);
  assert.deepEqual(publicRemixAfterSourceUpdate.sourceChain, [
    { available: false },
  ]);
  const remixAfterText = JSON.stringify(publicRemixAfterSourceUpdate);
  assert.ok(!remixAfterText.includes('公开 A'));
  assert.ok(!remixAfterText.includes('alice'));
  assert.equal(
    publicRemixAfterSourceUpdate.licenseRef,
    'fc-remix-attribution',
  );

  // -------------------------------------------------------------------------
  // Public collection copy, foreign references and owner-only editing
  // -------------------------------------------------------------------------
  const presetADetail2 = await json(await workDetail(presetA.id, cookieA), 200);
  const presetBDetail2 = await json(await workDetail(presetB.id, cookieA), 200);
  const publicCollection = await json(
    await send(
      'POST',
      '/me/collections',
      {
        title: '公开合集',
        description: '两个公开预设',
        tags: ['公开'],
        entries: [
          {
            target: {
              kind: 'preset',
              presetId: presetA.id,
              versionId: presetADetail2.currentVersion.id,
            },
            scene: '主按钮',
          },
          {
            target: {
              kind: 'preset',
              presetId: presetB.id,
              versionId: presetBDetail2.currentVersion.id,
            },
            scene: '次要按钮',
          },
        ],
      },
      cookieA,
      { 'idempotency-key': 'public-collection' },
    ),
    201,
  );
  const publicCollectionDetail = await json(
    await workDetail(publicCollection.id, cookieA),
    200,
  );
  const publicCollectionEntry0 =
    publicCollectionDetail.currentVersion.entries[0];
  await json(
    await send(
      'PUT',
      `/me/works/${publicCollection.id}/notes/${publicCollectionEntry0.entryKey}`,
      { text: 'COLLECTION-PRIVATE-NOTE' },
      cookieA,
    ),
    200,
  );
  const previewCollection = await json(
    await get(`/me/works/${publicCollection.id}/publish-preview`, cookieA),
    200,
  );
  assert.equal(previewCollection.eligible, true);
  const publishedCollection = await json(
    await publish(publicCollection.id, cookieA, {
      licenseRef: 'fc-remix-attribution',
      changeNote: '首次发布合集',
    }),
    201,
  );
  assert.equal(publishedCollection.visibility, 'public');
  const publicCollectionView = await json(
    await get(`/works/${publicCollection.id}`),
    200,
  );
  assert.equal(publicCollectionView.kind, 'collection');
  assert.equal(publicCollectionView.entries.length, 2);
  assert.equal(publicCollectionView.itemCount, 2);
  assert.equal(publicCollectionView.remixAllowed, false);
  const publicCollectionText = JSON.stringify(publicCollectionView);
  assert.ok(!publicCollectionText.includes('COLLECTION-PRIVATE-NOTE'));
  assert.ok(!publicCollectionText.includes('presetId'));
  assert.ok(!publicCollectionText.includes('targetWorkId'));

  const copiedCollectionResponse = await send(
    'POST',
    `/works/${publicCollection.id}/copies`,
    { title: '我的合集副本' },
    cookieB,
    { 'idempotency-key': 'copy-collection-b' },
  );
  const copiedCollection = await json(copiedCollectionResponse, 201);
  assert.equal(copiedCollection.kind, 'collection');
  assert.equal(copiedCollection.visibility, 'private');
  assert.equal(copiedCollection.entryCount, 2);
  assert.equal(
    await db.privateNote.count({ where: { workId: copiedCollection.id } }),
    0,
  );
  const copiedCollectionDetail = await json(
    await workDetail(copiedCollection.id, cookieB),
    200,
  );
  const copyEntries = copiedCollectionDetail.currentVersion.entries;
  assert.equal(copyEntries.length, 2);
  assert.deepEqual(
    copyEntries.map((entry) => entry.title),
    ['公开 A', '私密 B'],
  );
  assert.ok(copyEntries.every((entry) => entry.available));
  // Reordering keeps the foreign public preset references valid.
  const reordered = await json(
    await send(
      'POST',
      `/me/collections/${copiedCollection.id}/versions`,
      {
        title: '我的合集副本',
        description: '两个公开预设',
        tags: ['公开'],
        expectedRevision: 1,
        changeNote: '调整顺序',
        entries: [
          {
            entryKey: copyEntries[1].entryKey,
            target: {
              kind: 'preset',
              presetId: copyEntries[1].target.presetId,
              versionId: copyEntries[1].target.presetVersionId,
            },
            scene: copyEntries[1].scene,
          },
          {
            entryKey: copyEntries[0].entryKey,
            target: {
              kind: 'preset',
              presetId: copyEntries[0].target.presetId,
              versionId: copyEntries[0].target.presetVersionId,
            },
            scene: copyEntries[0].scene,
          },
        ],
      },
      cookieB,
      { 'idempotency-key': 'reorder-copy' },
    ),
    201,
  );
  assert.equal(reordered.visibility, 'private');
  const copiedCollectionDetail2 = await json(
    await workDetail(copiedCollection.id, cookieB),
    200,
  );
  assert.deepEqual(
    copiedCollectionDetail2.currentVersion.entries.map((entry) => entry.title),
    ['私密 B', '公开 A'],
  );
  assert.equal(
    (await send(
      'POST',
      `/me/collections/${copiedCollection.id}/versions`,
      {
        title: '越权',
        expectedRevision: 2,
        entries: [],
      },
      cookieA,
      { 'idempotency-key': 'unauthorized-copy' },
    )).status,
    404,
  );
  // B still has no public identity until explicitly opening one.
  assert.equal((await get('/profiles/bob')).status, 404);
  await json(
    await send(
      'PUT',
      '/me/profile',
      { handle: 'bob', displayName: 'Bob', bio: '前端开发' },
      cookieB,
    ),
    200,
  );
  const previewCopiedCollection = await json(
    await get(`/me/works/${copiedCollection.id}/publish-preview`, cookieB),
    200,
  );
  assert.equal(previewCopiedCollection.eligible, true);
  const publishedCopiedCollection = await json(
    await publish(copiedCollection.id, cookieB, {
      licenseRef: 'all-rights-reserved',
      changeNote: '整理顺序',
    }),
    201,
  );
  assert.equal(publishedCopiedCollection.visibility, 'public');
  const publicCopiedCollection = await json(
    await get(`/works/${copiedCollection.id}`),
    200,
  );
  assert.deepEqual(
    publicCopiedCollection.entries.map((entry) => entry.title),
    ['私密 B', '公开 A'],
  );
  assert.equal(publicCopiedCollection.source.available, true);
  assert.equal(publicCopiedCollection.source.kind, 'collection');
  assert.equal(publicCopiedCollection.source.handle, 'alice');
  // -------------------------------------------------------------------------
  // Q12 reporting, admin hide/freezeD derivations, appeals, restore, logs
  // -------------------------------------------------------------------------
  const publicRemixId = copiedPreset.id;
  const reportResponse = await send(
    'POST',
    `/works/${publicRemixId}/reports`,
    { category: 'copyright', details: 'REPORTER-PRIVATE-DETAIL' },
    cookieB,
  );
  const reportBody = await json(reportResponse, 201);
  assert.match(reportBody.receiptNo, /^FC-\d{8}-[A-F0-9]{6}$/);
  assert.equal(reportBody.status, 'open');
  assert.equal(
    (await send('POST', `/works/${publicRemixId}/reports`, { category: 'spam' }, null)).status,
    401,
  );
  const myReports = await json(await get('/me/reports', cookieB), 200);
  assert.ok(myReports.items.some((item) => item.receiptNo === reportBody.receiptNo));
  const myReportsText = JSON.stringify(myReports);
  assert.ok(!myReportsText.includes(userB.email));
  assert.ok(!myReportsText.includes('reporterId'));
  assert.equal(
    (await get(`/admin/community/reports?status=open`, cookieA)).status,
    403,
  );
  const adminReports = await json(
    await get('/admin/community/reports?status=open', cookieAdmin),
    200,
  );
  const listedReport = adminReports.items.find(
    (item) => item.id === reportBody.id,
  );
  assert.ok(listedReport);
  assert.equal(listedReport.target.title, '我的改编');
  const adminReportsText = JSON.stringify(adminReports);
  assert.ok(!adminReportsText.includes(userB.email));
  assert.ok(!adminReportsText.includes('reporterId'));

  const resolveReport = await send(
    'POST',
    `/admin/community/reports/${reportBody.id}/resolve`,
    { action: 'hide', reason: '需核实改编授权', freezeDerivatives: false },
    cookieAdmin,
  );
  const resolvedReport = await json(resolveReport, 200);
  assert.equal(resolvedReport.status, 'resolved');
  assert.equal((await get(`/works/${publicRemixId}`)).status, 404);
  const hiddenDetail = await json(
    await workDetail(publicRemixId, cookieC),
    200,
  );
  assert.equal(hiddenDetail.moderation, 'hidden');
  assert.equal(hiddenDetail.moderationReason, '需核实改编授权');
  assert.equal(hiddenDetail.visibility, 'private');
  assert.equal(hiddenDetail.publishedVersionId, null);

  // The author appeals. Another account cannot appeal or read the appeal list.
  const appealkey = await send(
    'POST',
    `/me/works/${publicRemixId}/appeals`,
    { message: '我保留了来源署名，请复核这份改编。' },
    cookieC,
  );
  const appeal = await json(appealkey, 201);
  assert.equal(appeal.status, 'open');
  assert.equal(
    (await send(
      'POST',
      `/me/works/${publicRemixId}/appeals`,
      { message: 'another pending appeal' },
      cookieC,
    )).status,
    409,
  );
  assert.equal(
    (await send(
      'POST',
      `/me/works/${publicRemixId}/appeals`,
      { message: 'not the owner cannot appeal' },
      cookieA,
    )).status,
    404,
  );
  const adminAppeals = await json(
    await get('/admin/community/appeals?status=open', cookieAdmin),
    200,
  );
  assert.ok(adminAppeals.items.some((item) => item.id === appeal.id));
  assert.ok(!JSON.stringify(adminAppeals).includes(userC.email));
  const rejected = await json(
    await send(
      'POST',
      `/admin/community/appeals/${appeal.id}/resolve`,
      { action: 'reject', note: '来源许可不完整' },
      cookieAdmin,
    ),
    200,
  );
  assert.equal(rejected.status, 'rejected');
  const stillHidden = await json(await workDetail(publicRemixId, cookieC), 200);
  assert.equal(stillHidden.moderation, 'hidden');
  const authorAppeals = await json(
    await get(`/me/works/${publicRemixId}/appeals`, cookieC),
    200,
  );
  assert.equal(authorAppeals.items[0].status, 'rejected');
  assert.equal(authorAppeals.items[0].resolutionNote, '来源许可不完整');

  // Restoring lifts the restriction only. The author must publish again.
  await json(
    await send(
      'POST',
      `/admin/community/works/${publicRemixId}/moderate`,
      { action: 'restore', reason: '申诉复核通过' },
      cookieAdmin,
    ),
    200,
  );
  const restoredDetail = await json(await workDetail(publicRemixId, cookieC), 200);
  assert.equal(restoredDetail.moderation, 'ok');
  assert.equal(restoredDetail.visibility, 'private');
  assert.equal(restoredDetail.publishedVersionId, null);
  assert.equal((await get(`/works/${publicRemixId}`)).status, 404);
  await json(
    await publish(publicRemixId, cookieC, {
      licenseRef: 'fc-remix-attribution',
      changeNote: '复核后重新发布，补充调整说明',
    }),
    201,
  );
  assert.equal((await get(`/works/${publicRemixId}`)).status, 200);

  // Dismissed reports keep the public page live.
  const dismissedReport = await json(
    await send(
      'POST',
      `/works/${publicRemixId}/reports`,
      { category: 'spam', details: 'not actionable' },
      cookieB,
    ),
    201,
  );
  await json(
    await send(
      'POST',
      `/admin/community/reports/${dismissedReport.id}/resolve`,
      { action: 'dismiss', reason: '未发现违规' },
      cookieAdmin,
    ),
    200,
  );
  assert.equal((await get(`/works/${publicRemixId}`)).status, 200);
  const receiptsAfterDismiss = await json(await get('/me/reports', cookieB), 200);
  assert.equal(
    receiptsAfterDismiss.items.find((item) => item.id === dismissedReport.id)
      .status,
    'dismissed',
  );

  // Admin hide with freezeDerivatives: hide A's public collection and freeze B's
  // copied collection derived from it.
  const hideA = await submitAdminHide(
    publicCollection.id,
    '测试连带冻结',
    true,
  );
  async function submitAdminHide(workId, reason, freezeDerivatives) {
    return json(
      await send(
        'POST',
        `/admin/community/works/${workId}/moderate`,
        { action: 'hide', reason, freezeDerivatives },
        cookieAdmin,
      ),
      200,
    );
  }
  assert.ok(hideA.frozenWorkIds.includes(copiedCollection.id));
  assert.equal((await get(`/works/${publicCollection.id}`)).status, 404);
  assert.equal((await get(`/works/${copiedCollection.id}`)).status, 404);
  const frozenCopy = await json(await workDetail(copiedCollection.id, cookieB), 200);
  assert.equal(frozenCopy.moderation, 'frozen');
  assert.equal(frozenCopy.visibility, 'private');
  await json(
    await send(
      'POST',
      `/admin/community/works/${publicCollection.id}/moderate`,
      { action: 'restore', reason: '解除原合集限制' },
      cookieAdmin,
    ),
    200,
  );
  const restoredCollection = await json(
    await workDetail(publicCollection.id, cookieA),
    200,
  );
  assert.equal(restoredCollection.moderation, 'ok');
  assert.equal(restoredCollection.visibility, 'private');
  assert.equal((await get(`/works/${publicCollection.id}`)).status, 404);
  const frozenStill = await json(await workDetail(copiedCollection.id, cookieB), 200);
  assert.equal(frozenStill.moderation, 'frozen');
  // Accepting an appeal lifts the freeze only; it never restores a public page.
  const frozenAppeal = await json(
    await send(
      'POST',
      `/me/works/${copiedCollection.id}/appeals`,
      { message: '这份合集只引用公开预设，请复核冻结范围。' },
      cookieB,
    ),
    201,
  );
  const acceptedAppeal = await json(
    await send(
      'POST',
      `/admin/community/appeals/${frozenAppeal.id}/resolve`,
      { action: 'accept', note: '已解除连带冻结' },
      cookieAdmin,
    ),
    200,
  );
  assert.equal(acceptedAppeal.status, 'accepted');
  const unfrozenCopy = await json(
    await workDetail(copiedCollection.id, cookieB),
    200,
  );
  assert.equal(unfrozenCopy.moderation, 'ok');
  assert.equal(unfrozenCopy.visibility, 'private');
  assert.equal(unfrozenCopy.publishedVersionId, null);
  assert.equal((await get(`/works/${copiedCollection.id}`)).status, 404);

  // Hide an unlisted preset through the direct moderation endpoint: its active
  // link is revoked and restoring does not bring the link back.
  assert.equal(
    (await send('POST', '/shares/resolve', { token: onlyShare2.token })).status,
    200,
  );
  await submitAdminHide(revokedShareOnly.id, '直接下架测试', false);
  assert.equal(
    (await send('POST', '/shares/resolve', { token: onlyShare2.token })).status,
    404,
  );
  await json(
    await send(
      'POST',
      `/admin/community/works/${revokedShareOnly.id}/moderate`,
      { action: 'restore', reason: '恢复编辑' },
      cookieAdmin,
    ),
    200,
  );
  assert.equal(
    (await send('POST', '/shares/resolve', { token: onlyShare2.token })).status,
    404,
  );
  const shareAfterRestore = await json(
    await get(`/me/works/${revokedShareOnly.id}/shares`, cookieA),
    200,
  );
  assert.ok(shareAfterRestore.items.every((item) => item.status === 'revoked'));

  const logs = await json(
    await get(`/admin/community/logs?workId=${publicCollection.id}`, cookieAdmin),
    200,
  );
  const actions = logs.items.map((item) => item.action);
  assert.ok(actions.includes('work.hidden'));
  assert.ok(actions.includes('work.restored'));
  assert.equal(
    (await get('/admin/community/logs', cookieA)).status,
    403,
  );
  const allLogs = await json(
    await get(`/admin/community/logs?workId=${publicRemixId}`, cookieAdmin),
    200,
  );
  const remixActions = allLogs.items.map((item) => item.action);
  for (const expected of [
    'work.hidden',
    'appeal.rejected',
    'work.restored',
    'report.dismissed',
  ]) {
    assert.ok(remixActions.includes(expected), expected);
  }
  const logsText = JSON.stringify(allLogs);
  assert.ok(!logsText.includes(userB.email));
  assert.ok(!logsText.includes(userC.email));

  // Feature switches stop new public publish and public reads at the service.
  process.env.FEATURE_COMMUNITY = 'false';
  assert.equal((await get(`/works/${publicRemixId}`)).status, 404);
  const emptyList = await json(await get('/works'), 200);
  assert.deepEqual(emptyList.items, []);
  const blockedByFlag = await publish(publicRemixId, cookieC, {
    licenseRef: 'fc-remix-attribution',
    changeNote: 'flag off',
  });
  assert.equal(blockedByFlag.status, 403);
  assert.equal((await json(blockedByFlag, 403)).message, 'COMMUNITY_DISABLED');
  process.env.FEATURE_COMMUNITY = 'true';
  assert.equal((await get(`/works/${publicRemixId}`)).status, 200);

  // -------------------------------------------------------------------------
  // Q11 / Q20 account deletion, cascade cleanup and third-party placeholders
  // -------------------------------------------------------------------------
  const publicRemixDetail = await json(
    await workDetail(publicRemixId, cookieC),
    200,
  );
  const carolCollection = await json(
    await send(
      'POST',
      '/me/collections',
      {
        title: 'Carol 的合集',
        description: '一个改编预设',
        entries: [
          {
            target: {
              kind: 'preset',
              presetId: publicRemixId,
              versionId: publicRemixDetail.currentVersion.id,
            },
          },
        ],
      },
      cookieC,
      { 'idempotency-key': 'carol-collection' },
    ),
    201,
  );
  await json(
    await publish(carolCollection.id, cookieC, {
      licenseRef: 'all-rights-reserved',
      changeNote: '合集首发',
    }),
    201,
  );
  assert.equal((await get(`/works/${carolCollection.id}`)).status, 200);
  // Copy the now-public Carol collection as B. It only references Carol's
  // public preset, so later deletion must leave an unavailable placeholder.
  const copiedCarolCollection = await json(
    await send(
      'POST',
      `/works/${carolCollection.id}/copies`,
      { title: 'Carol 合集副本' },
      cookieB,
      { 'idempotency-key': 'copy-carol-collection' },
    ),
    201,
  );
  assert.equal(copiedCarolCollection.kind, 'collection');
  await json(
    await publish(copiedCarolCollection.id, cookieB, {
      licenseRef: 'all-rights-reserved',
      changeNote: '保存公开合集',
    }),
    201,
  );
  assert.equal((await get(`/works/${copiedCarolCollection.id}`)).status, 200);
  const carolDeleteCode = await send(
    'POST',
    '/auth/delete/code',
    { currentPassword: password },
    cookieC,
  );
  await json(carolDeleteCode, 200);
  const code = sentCodes.find(
    (item) => item.email === userC.email && item.purpose === 'delete_account',
  );
  assert.ok(code);
  const deleted = await send(
    'POST',
    '/auth/delete',
    { code: code.code, currentPassword: password },
    cookieC,
  );
  await json(deleted, 200);

  assert.equal((await get('/profiles/carol')).status, 404);
  assert.equal((await get(`/works/${publicRemixId}`)).status, 404);
  assert.equal((await get(`/works/${carolCollection.id}`)).status, 404);
  assert.equal((await get('/auth/me', cookieC)).status, 401);
  assert.equal(
    await db.work.count({ where: { ownerId: userC.id } }),
    0,
  );
  assert.equal(
    await db.creatorProfile.count({ where: { userId: userC.id } }),
    0,
  );
  // B's own copy of a work derived from Carol still exists, and B's favorite
  // plus Carol's earlier reports do not disturb other accounts.
  assert.equal(
    await db.work.count({ where: { ownerId: userB.id, id: copiedCollection.id } }),
    1,
  );
  assert.equal(
    await db.effectFavorite.count({ where: { userId: userB.id } }),
    favoriteBefore,
  );
  assert.equal(
    await db.work.count({ where: { ownerId: userA.id } }),
    await db.work.count({
      where: {
        ownerId: userA.id,
        OR: [
          { id: presetA.id },
          { id: presetB.id },
          { id: collection.id },
          { id: publicCollection.id },
          { id: revokedShareOnly.id },
        ],
      },
    }),
  );

  // A collection from B referencing the deleted creator becomes unavailable
  // rather than exposing stale data.
  assert.equal(
    (await get(`/works/${copiedCarolCollection.id}`)).status,
    404,
  );
  assert.ok(
    await db.work.findUnique({ where: { id: copiedCarolCollection.id } }),
  );
  const afterDeletePlaceholder = await json(
    await get(`/me/works/${copiedCarolCollection.id}`, cookieB),
    200,
  );
  assert.equal(afterDeletePlaceholder.currentVersion.entries.length, 1);
  assert.equal(
    afterDeletePlaceholder.currentVersion.entries[0].available,
    false,
  );
  assert.equal(
    afterDeletePlaceholder.currentVersion.entries[0].unavailableReason,
    'PRESET_DELETED',
  );

  // A report receipt survives for its reporter; reporter identity is gone from
  // the admin queue after the reporter is deleted.
  const reportBeforeBDelete = await json(
    await send(
      'POST',
      `/works/${presetA.id}/reports`,
      { category: 'spam', details: 'before deletion' },
      cookieB,
    ),
    201,
  );
  const bReceipts = await json(await get('/me/reports', cookieB), 200);
  assert.ok(
    bReceipts.items.some((item) => item.id === reportBeforeBDelete.id),
  );
  const queueBefore = await json(
    await get('/admin/community/reports?status=open', cookieAdmin),
    200,
  );
  assert.ok(queueBefore.items.some((item) => item.id === reportBeforeBDelete.id));
  const bDeleteCodeResponse = await send(
    'POST',
    '/auth/delete/code',
    { currentPassword: password },
    cookieB,
  );
  await json(bDeleteCodeResponse, 200);
  const bCode = sentCodes.find(
    (item) => item.email === userB.email && item.purpose === 'delete_account',
  );
  assert.ok(bCode);
  await json(
    await send(
      'POST',
      '/auth/delete',
      { code: bCode.code, currentPassword: password },
      cookieB,
    ),
    200,
  );
  const queueAfter = await json(
    await get('/admin/community/reports?status=open', cookieAdmin),
    200,
  );
  assert.ok(!queueAfter.items.some((item) => item.id === reportBeforeBDelete.id));
  assert.equal(await db.report.count({ where: { reporterId: userB.id } }), 0);
  assert.equal(
    await db.work.count({ where: { id: publicCollection.id } }),
    1,
  );
  assert.equal(
    await db.effectFavorite.count({ where: { userId: userB.id } }),
    0,
  );
});
