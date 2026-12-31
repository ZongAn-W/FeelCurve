const assert = require('node:assert/strict');
const { readFileSync, mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const cookieParser = require('cookie-parser');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');

const PNG_1X1 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const PNG_DATA_URL = 'data:image/png;base64,' + PNG_1X1;

function statements(sql) {
  return sql
    .split(';')
    .map((part) => part.split('\n').filter((line) => !line.trim().startsWith('--')).join('\n').trim())
    .filter(Boolean);
}

function sessionCookie(response, name = 'fc_session') {
  const raw = response.headers.getSetCookie().find((item) => item.startsWith(name + '='));
  return raw ? raw.split(';')[0] : null;
}

test('account settings: profile, avatar, sessions, email change, and deletion', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-account-')), 'test.db');
  process.env.JWT_SECRET = 'test-account-settings-secret';
  process.env.MAIL_PROVIDER = 'log';
  process.env.GITHUB_CLIENT_ID = 'test-github-client-id';
  process.env.GITHUB_CLIENT_SECRET = 'test-github-client-secret';
  delete process.env.EMAIL_CODE_SECRET;

  const { AppModule } = require('../dist/app.module');
  const { MailService } = require('../dist/auth/mail.service');
  const { GrowthService } = require('../dist/analytics/growth.service');
  const db = new PrismaClient();
  await db.$executeRawUnsafe(
    'CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "isAdmin" BOOLEAN NOT NULL DEFAULT 0, "sessionVersion" INTEGER NOT NULL DEFAULT 0, "lastLoginAt" DATETIME, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
  );
  const emailMigration = readFileSync(join(__dirname, '../prisma/changes/20261229_email_codes.sql'), 'utf8');
  for (const statement of statements(emailMigration)) await db.$executeRawUnsafe(statement);
  const minimalTables = [
    'CREATE TABLE "Effect" ("id" TEXT NOT NULL PRIMARY KEY, "slug" TEXT NOT NULL UNIQUE, "title" TEXT NOT NULL, "authorId" TEXT, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
    'CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE("userId","slug"))',
    'CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE("userId","slug"))',
    'CREATE TABLE "UserAttribution" ("id" TEXT NOT NULL PRIMARY KEY, "userMarker" TEXT NOT NULL)',
    'CREATE TABLE "AccountEvent" ("id" TEXT NOT NULL PRIMARY KEY, "userMarker" TEXT)',
    'CREATE TABLE "UsageEvent" ("id" TEXT NOT NULL PRIMARY KEY, "userMarker" TEXT)',
    'CREATE TABLE "PageViewEvent" ("id" TEXT NOT NULL PRIMARY KEY, "userMarker" TEXT)',
    'CREATE TABLE "GrowthEvent" ("id" TEXT NOT NULL PRIMARY KEY, "userMarker" TEXT)',
    'CREATE TABLE "VisitSession" ("id" TEXT NOT NULL PRIMARY KEY, "userMarker" TEXT)',
  ];
  for (const sql of minimalTables) await db.$executeRawUnsafe(sql);

  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const mail = app.get(MailService);
  const sentCodes = [];
  const sentNotices = [];
  mail.sendVerificationCode = async (email, code, purpose) => {
    sentCodes.push({ email, code, purpose });
  };
  mail.sendEmailChangedNotice = async (oldEmail, newEmail) => {
    sentNotices.push({ oldEmail, newEmail });
  };
  await app.listen(0, '127.0.0.1');
  t.after(async () => {
    await app.close();
    await db.$disconnect();
  });

  const base = (await app.getUrl()) + '/api';
  const request = (path, init = {}) => fetch(base + path, init);
  const send = (method, path, body, cookie) =>
    request(path, {
      method,
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  const post = (path, body, cookie) => send('POST', path, body, cookie);
  const codeFor = (email, purpose) =>
    sentCodes.findLast((entry) => entry.email === email && entry.purpose === purpose)?.code;
  const registerUser = async (email, name, password = 'AccountPass-12345') => {
    assert.equal((await post('/auth/register/code', { email })).status, 200);
    const response = await post('/auth/register', {
      email,
      password,
      name,
      code: codeFor(email, 'register'),
    });
    assert.equal(response.status, 201);
    return { cookie: sessionCookie(response), body: await response.json() };
  };
  const me = async (cookie) => {
    const response = await request('/auth/me', { headers: { cookie } });
    return { status: response.status, body: response.status === 200 ? await response.json() : null };
  };
  const wrongCode = (code) => (code === '000000' ? '111111' : '000000');

  await registerUser('b@example.com', 'Bob', 'OtherPass-12345');
  const { cookie: firstCookie } = await registerUser('a@example.com', 'Ann');
  const loginA = await post('/auth/login', { email: 'a@example.com', password: 'AccountPass-12345' });
  assert.equal(loginA.status, 200);
  const secondCookie = sessionCookie(loginA);
  const userA = await db.user.findUniqueOrThrow({ where: { email: 'a@example.com' } });

  // 1. Basic profile updates: trim, clear, reject overlong names, ignore unknown fields.
  assert.equal((await send('PATCH', '/auth/profile', { name: 'X' })).status, 401);
  const renamed = await send('PATCH', '/auth/profile', { name: '  Ann Updated  ', isAdmin: true }, firstCookie);
  assert.equal(renamed.status, 200);
  assert.equal((await renamed.json()).user.name, 'Ann Updated');
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: userA.id } })).isAdmin, false);
  const cleared = await send('PATCH', '/auth/profile', { name: '   ' }, firstCookie);
  assert.equal(cleared.status, 200);
  assert.equal((await cleared.json()).user.name, null);
  const kept = await send('PATCH', '/auth/profile', {}, firstCookie);
  assert.equal(kept.status, 200);
  assert.equal((await kept.json()).user.name, null);
  const tooLong = await send('PATCH', '/auth/profile', { name: 'x'.repeat(51) }, firstCookie);
  assert.equal(tooLong.status, 400);
  assert.match(JSON.stringify(await tooLong.json()), /NAME_TOO_LONG/);

  // 2. Avatar accepts small PNG/JPEG/WebP data URLs with matching magic bytes only.
  const avatar = await post('/auth/avatar', { image: PNG_DATA_URL }, firstCookie);
  assert.equal(avatar.status, 200);
  assert.match((await avatar.json()).user.avatarUrl, /^data:image\/png;base64,/);
  const storedAvatar = await db.user.findUniqueOrThrow({ where: { id: userA.id } });
  assert.match(storedAvatar.avatarUrl, /^data:image\/png;base64,/);
  const svg = await post('/auth/avatar', { image: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }, firstCookie);
  assert.equal(svg.status, 400);
  assert.match(JSON.stringify(await svg.json()), /AVATAR_INVALID/);
  const fakePng = await post('/auth/avatar', { image: 'data:image/png;base64,QUFBQQ==' }, firstCookie);
  assert.equal(fakePng.status, 400);
  assert.match(JSON.stringify(await fakePng.json()), /AVATAR_INVALID/);
  const oversizedBytes = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(66 * 1024)]);
  const oversized = await post('/auth/avatar', { image: 'data:image/png;base64,' + oversizedBytes.toString('base64') }, firstCookie);
  assert.equal(oversized.status, 400);
  assert.match(JSON.stringify(await oversized.json()), /AVATAR_TOO_LARGE/);
  const removedAvatar = await send('DELETE', '/auth/avatar', undefined, firstCookie);
  assert.equal(removedAvatar.status, 200);
  assert.equal((await removedAvatar.json()).user.avatarUrl, null);
  assert.equal((await post('/auth/avatar', { image: PNG_DATA_URL }, firstCookie)).status, 200);

  // 3. GitHub login and linking keep a custom avatar; GitHub avatar is used otherwise.
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url === 'https://github.com/login/oauth/access_token') {
      return Response.json({ access_token: 'token:a', token_type: 'bearer' });
    }
    if (url === 'https://api.github.com/user') {
      return Response.json({ id: 88002, login: 'ann-gh', name: 'Ann GH', avatar_url: 'https://avatars.example/ann' });
    }
    if (url === 'https://api.github.com/user/emails') {
      return Response.json([{ email: 'a@example.com', primary: true, verified: true }]);
    }
    return originalFetch(input, init);
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  await db.user.update({ where: { id: userA.id }, data: { githubId: '88002' } });
  const githubLogin = await post('/auth/github/callback', {});
  assert.equal(githubLogin.status, 404);
  const { AuthService } = require('../dist/auth/auth.service');
  const session = await app.get(AuthService).loginWithGithub('a');
  assert.equal(session.user.github, true);
  assert.match((await db.user.findUniqueOrThrow({ where: { id: userA.id } })).avatarUrl, /^data:image\/png;base64,/);
  globalThis.fetch = originalFetch;

  // 4. Signing out other devices rotates the caller's cookie and invalidates old cookies.
  const otherCookie = firstCookie;
  const rotate = await post('/auth/logout-others', {}, secondCookie);
  assert.equal(rotate.status, 200);
  const currentCookie = sessionCookie(rotate);
  assert.ok(currentCookie && currentCookie !== secondCookie);
  assert.equal((await me(secondCookie)).status, 401);
  assert.equal((await me(otherCookie)).status, 401);
  assert.equal((await me(currentCookie)).status, 200);

  // 5. Email change requires the current password (when one exists) and a code sent to the new address.
  const wrongPassword = await post('/auth/email/code', { email: 'new@example.com', currentPassword: 'WrongPass-12345' }, currentCookie);
  assert.equal(wrongPassword.status, 401);
  assert.match(JSON.stringify(await wrongPassword.json()), /INVALID_CURRENT_PASSWORD/);
  const missingPassword = await post('/auth/email/code', { email: 'new@example.com' }, currentCookie);
  assert.equal(missingPassword.status, 400);
  assert.match(JSON.stringify(await missingPassword.json()), /CURRENT_PASSWORD_REQUIRED/);
  const sameEmail = await post('/auth/email/code', { email: 'A@Example.com', currentPassword: 'AccountPass-12345' }, currentCookie);
  assert.equal(sameEmail.status, 400);
  assert.match(JSON.stringify(await sameEmail.json()), /EMAIL_UNCHANGED/);
  const takenEmail = await post('/auth/email/code', { email: 'b@example.com', currentPassword: 'AccountPass-12345' }, currentCookie);
  assert.equal(takenEmail.status, 409);
  assert.match(JSON.stringify(await takenEmail.json()), /EMAIL_TAKEN/);
  const badEmail = await post('/auth/email/code', { email: 'not-an-email', currentPassword: 'AccountPass-12345' }, currentCookie);
  assert.equal(badEmail.status, 400);
  assert.match(JSON.stringify(await badEmail.json()), /INVALID_EMAIL/);
  const emailCodeResponse = await post('/auth/email/code', { email: '  New@Example.com ', currentPassword: 'AccountPass-12345' }, currentCookie);
  assert.equal(emailCodeResponse.status, 200);
  const emailCode = codeFor('new@example.com', 'change_email');
  assert.match(emailCode, /^\d{6}$/);
  const rapidResend = await post('/auth/email/code', { email: 'other@example.com', currentPassword: 'AccountPass-12345' }, currentCookie);
  assert.equal(rapidResend.status, 429);
  assert.match(JSON.stringify(await rapidResend.json()), /CODE_TOO_FREQUENT/);
  const badChange = await post('/auth/email', { email: 'new@example.com', code: wrongCode(emailCode), currentPassword: 'AccountPass-12345' }, currentCookie);
  assert.equal(badChange.status, 400);
  assert.match(JSON.stringify(await badChange.json()), /CODE_INVALID/);
  const changeWrongPassword = await post('/auth/email', { email: 'new@example.com', code: emailCode, currentPassword: 'WrongPass-12345' }, currentCookie);
  assert.equal(changeWrongPassword.status, 401);
  const changed = await post('/auth/email', { email: 'new@example.com', code: emailCode, currentPassword: 'AccountPass-12345' }, currentCookie);
  assert.equal(changed.status, 200);
  const changedCookie = sessionCookie(changed);
  assert.ok(changedCookie && changedCookie !== currentCookie);
  assert.equal((await changed.json()).user.email, 'new@example.com');
  assert.equal((await me(changedCookie)).body.user.email, 'new@example.com');
  assert.equal((await me(currentCookie)).status, 401);
  assert.deepEqual(sentNotices.at(-1), { oldEmail: 'a@example.com', newEmail: 'new@example.com' });
  assert.equal((await post('/auth/login', { email: 'a@example.com', password: 'AccountPass-12345' })).status, 401);
  assert.equal((await post('/auth/login', { email: 'new@example.com', password: 'AccountPass-12345' })).status, 200);

  // 6. Deletion verifies password and email code, then removes the account and its data.
  const bob = await db.user.findUniqueOrThrow({ where: { email: 'b@example.com' } });
  await db.effect.create({ data: { slug: 'owned-effect', title: 'Owned', authorId: userA.id } });
  await db.effectFavorite.createMany({ data: [{ userId: userA.id, slug: 'favorite-one' }, { userId: bob.id, slug: 'favorite-one' }] });
  await db.effectLike.createMany({ data: [{ userId: userA.id, slug: 'like-one' }, { userId: bob.id, slug: 'like-one' }] });
  const marker = app.get(GrowthService).userMarker(userA.id);
  const bobMarker = app.get(GrowthService).userMarker(bob.id);
  await db.$executeRawUnsafe('INSERT INTO "UserAttribution" ("id", "userMarker") VALUES (?, ?)', 'ua-a', marker);
  await db.$executeRawUnsafe('INSERT INTO "UserAttribution" ("id", "userMarker") VALUES (?, ?)', 'ua-b', bobMarker);
  await db.$executeRawUnsafe('INSERT INTO "AccountEvent" ("id", "userMarker") VALUES (?, ?)', 'ae-a', marker);
  await db.$executeRawUnsafe('INSERT INTO "AccountEvent" ("id", "userMarker") VALUES (?, ?)', 'ae-b', bobMarker);
  for (const table of ['UsageEvent', 'PageViewEvent', 'GrowthEvent', 'VisitSession']) {
    await db.$executeRawUnsafe(`INSERT INTO "${table}" ("id", "userMarker") VALUES (?, ?)`, `${table}-a`, marker);
    await db.$executeRawUnsafe(`INSERT INTO "${table}" ("id", "userMarker") VALUES (?, ?)`, `${table}-b`, bobMarker);
  }

  const deleteNoPassword = await post('/auth/delete/code', {}, changedCookie);
  assert.equal(deleteNoPassword.status, 400);
  assert.match(JSON.stringify(await deleteNoPassword.json()), /CURRENT_PASSWORD_REQUIRED/);
  const deleteBadPassword = await post('/auth/delete/code', { currentPassword: 'WrongPass-12345' }, changedCookie);
  assert.equal(deleteBadPassword.status, 401);
  assert.match(JSON.stringify(await deleteBadPassword.json()), /INVALID_CURRENT_PASSWORD/);
  const deleteCodeResponse = await post('/auth/delete/code', { currentPassword: 'AccountPass-12345' }, changedCookie);
  assert.equal(deleteCodeResponse.status, 200);
  const deleteCode = codeFor('new@example.com', 'delete_account');
  assert.match(deleteCode, /^\d{6}$/);
  const badDelete = await post('/auth/delete', { code: wrongCode(deleteCode), currentPassword: 'AccountPass-12345' }, changedCookie);
  assert.equal(badDelete.status, 400);
  assert.match(JSON.stringify(await badDelete.json()), /CODE_INVALID/);
  assert.equal(await db.user.count({ where: { id: userA.id } }), 1);
  const deleted = await post('/auth/delete', { code: deleteCode, currentPassword: 'AccountPass-12345' }, changedCookie);
  assert.equal(deleted.status, 200);
  assert.deepEqual(await deleted.json(), { ok: true });
  assert.ok(deleted.headers.getSetCookie().some((item) => item.startsWith('fc_session=;')));
  assert.equal(await db.user.count({ where: { id: userA.id } }), 0);
  assert.equal((await db.effect.findUniqueOrThrow({ where: { slug: 'owned-effect' } })).authorId, null);
  assert.equal(await db.effectFavorite.count({ where: { userId: userA.id } }), 0);
  assert.equal(await db.effectLike.count({ where: { userId: userA.id } }), 0);
  assert.equal(await db.effectFavorite.count({ where: { userId: bob.id } }), 1);
  assert.equal(await db.effectLike.count({ where: { userId: bob.id } }), 1);
  assert.equal((await db.$queryRawUnsafe('SELECT "id" FROM "UserAttribution" WHERE "userMarker" = ?', marker)).length, 0);
  assert.equal((await db.$queryRawUnsafe('SELECT "id" FROM "AccountEvent" WHERE "userMarker" = ?', marker)).length, 0);
  assert.equal((await db.$queryRawUnsafe('SELECT "id" FROM "UserAttribution" WHERE "userMarker" = ?', bobMarker)).length, 1);
  assert.equal((await db.$queryRawUnsafe('SELECT "id" FROM "AccountEvent" WHERE "userMarker" = ?', bobMarker)).length, 1);
  for (const table of ['UsageEvent', 'PageViewEvent', 'GrowthEvent', 'VisitSession']) {
    const cleared = await db.$queryRawUnsafe(`SELECT "userMarker" AS marker FROM "${table}" WHERE "id" = ?`, `${table}-a`);
    assert.equal(cleared[0].marker, null);
    const kept = await db.$queryRawUnsafe(`SELECT "userMarker" AS marker FROM "${table}" WHERE "id" = ?`, `${table}-b`);
    assert.equal(kept[0].marker, bobMarker);
  }
  assert.equal((await me(changedCookie)).status, 401);
  assert.equal((await post('/auth/login', { email: 'new@example.com', password: 'AccountPass-12345' })).status, 401);
  assert.equal((await post('/auth/register/code', { email: 'new@example.com' })).status, 200);

  // 7. A passwordless GitHub-only account can request and confirm deletion without a password.
  const githubOnly = await db.user.create({ data: { email: 'gh-only@example.com', githubId: '88003', name: 'GH Only' } });
  const githubOnlyLogin = await post('/auth/login', { email: 'gh-only@example.com', password: 'x' });
  assert.equal(githubOnlyLogin.status, 401);
  const directSession = await app.get(AuthService).issueSession(githubOnly);
  const ghCookie = 'fc_session=' + directSession.token;
  assert.equal((await post('/auth/delete/code', {}, ghCookie)).status, 200);
  const ghCode = codeFor('gh-only@example.com', 'delete_account');
  const ghDeleted = await post('/auth/delete', { code: ghCode }, ghCookie);
  assert.equal(ghDeleted.status, 200);
  assert.equal(await db.user.count({ where: { id: githubOnly.id } }), 0);
});

test('mail: change-email and deletion verification content', async () => {
  process.env.MAIL_PROVIDER = 'aliyun';
  const { MailService } = require('../dist/auth/mail.service');
  const mail = new MailService(new (require('@nestjs/config').ConfigService)({
    ALIYUN_DM_ACCESS_KEY_ID: 'id',
    ALIYUN_DM_ACCESS_KEY_SECRET: 'secret',
    MAIL_FROM_EMAIL: 'noreply@example.com',
  }));
  const sent = [];
  mail.sendWithAliyun = async (email, subject, body) => {
    sent.push({ email, subject, body });
  };
  await mail.sendVerificationCode('new@example.com', '123456', 'change_email');
  await mail.sendVerificationCode('old@example.com', '654321', 'delete_account');
  await mail.sendEmailChangedNotice('old@example.com', 'new@example.com');
  assert.equal(sent.length, 3);
  assert.match(sent[0].subject, /换绑邮箱/);
  assert.match(sent[0].body, /123456/);
  assert.match(sent[1].subject, /注销账号/);
  assert.match(sent[1].body, /654321/);
  assert.match(sent[1].body, /永久删除/);
  assert.equal(sent[2].email, 'old@example.com');
  assert.match(sent[2].body, /old@example\.com/);
  assert.match(sent[2].body, /new@example\.com/);
});
