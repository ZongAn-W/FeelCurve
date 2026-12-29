const assert = require('node:assert/strict');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');

function cookieFrom(response, name = 'fc_session') {
  const raw = response.headers.getSetCookie().find((item) => item.startsWith(name + '='));
  return raw ? raw.split(';')[0] : null;
}

test('github auth: no implicit email linking, explicit link, initial password setup', async (t) => {
  const webUrl = 'http://web.feelcurve.test';
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-auth-')), 'test.db');
  process.env.JWT_SECRET = 'test-auth-github-secret';
  process.env.WEB_APP_URL = webUrl;
  process.env.API_PUBLIC_URL = 'http://api.feelcurve.test';
  process.env.GITHUB_CLIENT_ID = 'test-github-client-id';
  process.env.GITHUB_CLIENT_SECRET = 'test-github-client-secret';
  delete process.env.GITHUB_CALLBACK_URL;

  const accounts = {
    'code-owner': {
      id: 91001,
      login: 'owner-gh',
      name: 'Owner GH',
      avatarUrl: 'https://avatars.example/owner',
      emails: [
        { email: 'owner@example.com', primary: true, verified: true },
        { email: 'unverified@example.com', primary: false, verified: false },
      ],
    },
    'code-new': {
      id: 91002,
      login: 'new-gh',
      name: 'New GH',
      avatarUrl: 'https://avatars.example/new',
      emails: [{ email: 'new@example.com', primary: true, verified: true }],
    },
    'code-other': {
      id: 91004,
      login: 'other-gh',
      name: 'Other GH',
      avatarUrl: 'https://avatars.example/other',
      emails: [{ email: 'different@example.com', primary: true, verified: true }],
    },
    'code-collide': {
      id: 91006,
      login: 'collide-gh',
      name: 'Collide GH',
      avatarUrl: 'https://avatars.example/collide',
      emails: [{ email: 'collide@example.com', primary: true, verified: true }],
    },
  };

  const originalFetch = globalThis.fetch;
  const tokenRequests = [];
  const emailRequests = [];
  globalThis.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url === 'https://github.com/login/oauth/access_token') {
      const body = new URLSearchParams(String(init?.body ?? ''));
      const code = body.get('code');
      tokenRequests.push({ code, clientId: body.get('client_id') });
      const account = accounts[code];
      if (!account) {
        return Response.json({ error: 'bad_verification_code', error_description: 'The code passed is incorrect or expired.' });
      }
      return Response.json({ access_token: 'token:' + code, token_type: 'bearer', scope: 'read:user' });
    }
    if (url === 'https://api.github.com/user' || url === 'https://api.github.com/user/emails') {
      const token = new Headers(init?.headers).get('authorization');
      const code = String(token ?? '').replace(/^Bearer token:/, '');
      const account = accounts[code];
      if (!account) return Response.json({ message: 'Bad credentials' }, { status: 401 });
      if (url.endsWith('/emails')) {
        emailRequests.push(code);
        return Response.json(account.emails);
      }
      return Response.json({
        id: account.id,
        login: account.login,
        name: account.name,
        avatar_url: account.avatarUrl,
      });
    }
    throw new Error('Unexpected outgoing fetch in auth test: ' + url);
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });

  const { AppModule } = require('../dist/app.module');
  const db = new PrismaClient();
  await db.$executeRawUnsafe(
    'CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "isAdmin" BOOLEAN NOT NULL DEFAULT 0, "sessionVersion" INTEGER NOT NULL DEFAULT 0, "lastLoginAt" DATETIME, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
  );
  const ownerHash = await bcrypt.hash('OwnerPass-12345', 4);
  const owner = await db.user.create({
    data: { email: 'owner@example.com', password: ownerHash, name: 'Owner' },
  });

  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(0, '127.0.0.1');
  t.after(async () => {
    await app.close();
    await db.$disconnect();
  });
  const base = (await app.getUrl()) + '/api';
  const localFetch = (path, init) => originalFetch(base + path, init);
  const postJson = (path, body, cookie) =>
    localFetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    });

  const beginGithub = async (path, sessionCookie) => {
    const response = await localFetch(path, {
      headers: sessionCookie ? { cookie: sessionCookie } : {},
      redirect: 'manual',
    });
    const location = response.headers.get('location');
    const stateCookie = cookieFrom(response, 'fc_github_state');
    const state = location?.startsWith('https://github.com/login/oauth/authorize')
      ? new URL(location).searchParams.get('state')
      : null;
    return { response, location, stateCookie, state };
  };
  const finishGithub = (code, start, sessionCookie) => {
    const cookies = [start.stateCookie, sessionCookie].filter(Boolean).join('; ');
    return localFetch(
      `/auth/github/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(start.state)}`,
      { headers: { cookie: cookies }, redirect: 'manual' },
    );
  };
  const login = (email, password) =>
    postJson('/auth/login', { email, password });

  // A local password account signs in normally.
  const ownerLogin = await login('owner@example.com', 'OwnerPass-12345');
  assert.equal(ownerLogin.status, 200);
  const ownerCookie = cookieFrom(ownerLogin);
  assert.ok(ownerCookie);
  const ownerLoginBody = await ownerLogin.json();
  assert.equal(ownerLoginBody.user.hasPassword, true);
  assert.equal(ownerLoginBody.user.github, false);

  // 1. GitHub login with the same verified email must not merge into the local account.
  const deniedStart = await beginGithub('/auth/github?next=%2Ffavorites');
  assert.equal(deniedStart.response.status, 302);
  assert.equal(deniedStart.response.headers.getSetCookie().some((c) => c.includes('HttpOnly') && c.includes('Path=/api/auth')), true);
  const authorizeUrl = new URL(deniedStart.location);
  assert.equal(authorizeUrl.searchParams.get('client_id'), 'test-github-client-id');
  assert.equal(authorizeUrl.searchParams.get('redirect_uri'), 'http://api.feelcurve.test/api/auth/github/callback');
  assert.equal(authorizeUrl.searchParams.get('scope'), 'read:user user:email');
  assert.equal(authorizeUrl.searchParams.get('allow_signup'), 'true');
  const deniedCallback = await finishGithub('code-owner', deniedStart);
  assert.equal(deniedCallback.status, 302);
  assert.equal(deniedCallback.headers.get('location'), webUrl + '/login?error=github_link_required');
  assert.equal(cookieFrom(deniedCallback), null);
  const ownerAfterDenied = await db.user.findUniqueOrThrow({ where: { id: owner.id } });
  assert.equal(ownerAfterDenied.githubId, null);
  assert.equal(ownerAfterDenied.password, ownerHash);
  assert.equal(ownerAfterDenied.sessionVersion, 0);

  // 2. A brand-new GitHub user gets an account without a password.
  const newStart = await beginGithub('/auth/github?next=%2Ffavorites');
  const newCallback = await finishGithub('code-new', newStart);
  assert.equal(newCallback.status, 302);
  assert.equal(newCallback.headers.get('location'), webUrl + '/favorites');
  const newUserCookie = cookieFrom(newCallback);
  assert.ok(newUserCookie);
  const newUser = await db.user.findUniqueOrThrow({ where: { email: 'new@example.com' } });
  assert.equal(newUser.githubId, '91002');
  assert.equal(newUser.password, null);
  const newMe = await localFetch('/auth/me', { headers: { cookie: newUserCookie } });
  assert.equal(newMe.status, 200);
  const newMeBody = await newMe.json();
  assert.equal(newMeBody.user.github, true);
  assert.equal(newMeBody.user.hasPassword, false);

  // 3. A GitHub-only user can set an initial password without a current password.
  const noCurrent = await postJson('/auth/password', { newPassword: 'FirstPass-12345' }, newUserCookie);
  assert.equal(noCurrent.status, 200);
  const noCurrentBody = await noCurrent.json();
  assert.equal(noCurrentBody.user.hasPassword, true);
  const newSessionCookie = cookieFrom(noCurrent);
  assert.ok(newSessionCookie && newSessionCookie !== newUserCookie);
  assert.equal((await localFetch('/auth/me', { headers: { cookie: newUserCookie } })).status, 401);
  assert.equal((await localFetch('/auth/me', { headers: { cookie: newSessionCookie } })).status, 200);
  const newWithPassword = await db.user.findUniqueOrThrow({ where: { id: newUser.id } });
  assert.match(newWithPassword.password, /^\$2[aby]\$/);
  assert.equal(newWithPassword.sessionVersion, 1);
  assert.equal((await login('new@example.com', 'FirstPass-12345')).status, 200);

  // Once a password exists, it is required and checked before replacing it.
  const missingCurrent = await postJson('/auth/password', { newPassword: 'SecondPass-12345' }, newSessionCookie);
  assert.equal(missingCurrent.status, 400);
  assert.match(JSON.stringify(await missingCurrent.json()), /CURRENT_PASSWORD_REQUIRED/);
  const wrongCurrent = await postJson(
    '/auth/password',
    { currentPassword: 'WrongPass-12345', newPassword: 'SecondPass-12345' },
    newSessionCookie,
  );
  assert.equal(wrongCurrent.status, 401);
  assert.match(JSON.stringify(await wrongCurrent.json()), /INVALID_CURRENT_PASSWORD/);
  const changed = await postJson(
    '/auth/password',
    { currentPassword: 'FirstPass-12345', newPassword: 'SecondPass-12345' },
    newSessionCookie,
  );
  assert.equal(changed.status, 200);
  const changedCookie = cookieFrom(changed);
  assert.ok(changedCookie);
  assert.equal((await login('new@example.com', 'SecondPass-12345')).status, 200);
  assert.equal((await login('new@example.com', 'FirstPass-12345')).status, 401);

  // 4. Linking requires a signed-in session.
  const anonymousLinkStart = await localFetch('/auth/github/link', { redirect: 'manual' });
  assert.equal(anonymousLinkStart.status, 401);

  const ownerLinkStart = await beginGithub('/auth/github/link?next=%2Faccount', ownerCookie);
  assert.equal(ownerLinkStart.response.status, 302);
  assert.equal(new URL(ownerLinkStart.location).searchParams.get('scope'), 'read:user');
  assert.ok(ownerLinkStart.stateCookie);
  assert.ok(ownerLinkStart.state);

  // A valid link state without the session cookie cannot link the account.
  const emailsBeforeLink = emailRequests.length;
  const noSessionCallback = await finishGithub('code-owner', ownerLinkStart);
  assert.equal(noSessionCallback.status, 302);
  assert.equal(noSessionCallback.headers.get('location'), webUrl + '/login?error=github_state&next=%2Faccount');
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: owner.id } })).githubId, null);

  // 5. A signed-in user explicitly links the GitHub account.
  const freshLinkStart = await beginGithub('/auth/github/link?next=%2Faccount', ownerCookie);
  const linkedCallback = await finishGithub('code-owner', freshLinkStart, ownerCookie);
  assert.equal(linkedCallback.status, 302);
  assert.equal(linkedCallback.headers.get('location'), webUrl + '/account?status=github_linked');
  assert.equal(cookieFrom(linkedCallback), null);
  assert.equal(emailRequests.length, emailsBeforeLink);
  const ownerAfterLink = await db.user.findUniqueOrThrow({ where: { id: owner.id } });
  assert.equal(ownerAfterLink.githubId, '91001');
  assert.equal(ownerAfterLink.password, ownerHash);
  assert.equal(ownerAfterLink.sessionVersion, 0);
  const ownerMe = await localFetch('/auth/me', { headers: { cookie: ownerCookie } });
  assert.equal(ownerMe.status, 200);
  const ownerMeBody = await ownerMe.json();
  assert.equal(ownerMeBody.user.github, true);
  assert.equal(ownerMeBody.user.hasPassword, true);

  // Repeated GitHub login now finds the linked user and does not create a duplicate.
  const linkedLoginStart = await beginGithub('/auth/github?next=%2Faccount', null);
  const linkedLoginCallback = await finishGithub('code-owner', linkedLoginStart);
  assert.equal(linkedLoginCallback.status, 302);
  assert.equal(linkedLoginCallback.headers.get('location'), webUrl + '/account');
  assert.ok(cookieFrom(linkedLoginCallback));
  assert.equal(await db.user.count({ where: { email: 'owner@example.com' } }), 1);
  assert.equal(await db.user.count(), 2);

  // Already-linked accounts cannot start another link.
  const alreadyLinkedStart = await beginGithub('/auth/github/link', ownerCookie);
  assert.equal(alreadyLinkedStart.response.status, 302);
  assert.equal(alreadyLinkedStart.response.headers.get('location'), webUrl + '/account?error=github_already_linked');

  // 6. Linking a GitHub identity owned by another user conflicts without changing either account.
  const collide = await db.user.create({
    data: {
      email: 'collide@example.com',
      password: await bcrypt.hash('CollidePass-12345', 4),
      githubId: '99999',
    },
  });
  const collideLogin = await login('collide@example.com', 'CollidePass-12345');
  const collideCookie = cookieFrom(collideLogin);
  assert.ok(collideCookie);
  const collideStart = await beginGithub('/auth/github?next=%2F', null);
  const collideLoginCallback = await finishGithub('code-collide', collideStart);
  assert.equal(collideLoginCallback.status, 302);
  assert.equal(collideLoginCallback.headers.get('location'), webUrl + '/login?error=github_linked');
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: collide.id } })).githubId, '99999');

  const other = await db.user.create({
    data: {
      email: 'mismatch@example.com',
      password: await bcrypt.hash('MismatchPass-12345', 4),
    },
  });
  const otherLogin = await login('mismatch@example.com', 'MismatchPass-12345');
  const otherCookie = cookieFrom(otherLogin);
  const otherStart = await beginGithub('/auth/github/link', otherCookie);
  const otherCallback = await finishGithub('code-new', otherStart, otherCookie);
  assert.equal(otherCallback.status, 302);
  assert.equal(otherCallback.headers.get('location'), webUrl + '/account?error=github_linked');
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: other.id } })).githubId, null);

  // Explicit linking is allowed even when the GitHub email differs from the local email.
  const differentStart = await beginGithub('/auth/github/link', otherCookie);
  const differentCallback = await finishGithub('code-other', differentStart, otherCookie);
  assert.equal(differentCallback.status, 302);
  assert.equal(differentCallback.headers.get('location'), webUrl + '/account?status=github_linked');
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: other.id } })).githubId, '91004');
});
