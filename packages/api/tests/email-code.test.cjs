const assert = require('node:assert/strict');
const { readFileSync, mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const cookieParser = require('cookie-parser');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');

function statements(sql) {
  return sql
    .split(';')
    .map((part) => part.split('\n').filter((line) => !line.trim().startsWith('--')).join('\n').trim())
    .filter(Boolean);
}

function cookieFrom(response, name = 'fc_session') {
  const raw = response.headers.getSetCookie().find((item) => item.startsWith(name + '='));
  return raw ? raw.split(';')[0] : null;
}

test('email codes: register, reset password, expiry and attempt limits', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-email-code-')), 'test.db');
  process.env.JWT_SECRET = 'test-email-code-secret';
  process.env.MAIL_PROVIDER = 'log';
  delete process.env.EMAIL_CODE_SECRET;

  const { AppModule } = require('../dist/app.module');
  const { MailService } = require('../dist/auth/mail.service');
  const db = new PrismaClient();
  await db.$executeRawUnsafe('CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "isAdmin" BOOLEAN NOT NULL DEFAULT 0, "sessionVersion" INTEGER NOT NULL DEFAULT 0, "lastLoginAt" DATETIME, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  const migration = readFileSync(join(__dirname, '../prisma/changes/20261229_email_codes.sql'), 'utf8');
  for (const statement of statements(migration)) await db.$executeRawUnsafe(statement);

  const app = await NestFactory.create(AppModule, { logger: false });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const sent = [];
  app.get(MailService).sendVerificationCode = async (email, code, purpose) => {
    sent.push({ email, code, purpose });
  };
  await app.listen(0, '127.0.0.1');
  t.after(async () => {
    await app.close();
    await db.$disconnect();
  });

  const base = (await app.getUrl()) + '/api';
  const post = (path, body, cookie) =>
    fetch(base + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
      body: JSON.stringify(body),
    });
  const lastSent = () => sent.at(-1);
  const lastCode = (email, purpose) => {
    const item = sent.findLast((entry) => entry.email === email && entry.purpose === purpose);
    return item?.code;
  };

  // 1. A code is required to register and is stored hashed, one-time and time-limited.
  const requestCode = await post('/auth/register/code', { email: '  New@Example.com ' });
  assert.equal(requestCode.status, 200);
  assert.deepEqual(await requestCode.json(), { ok: true });
  assert.equal(sent.length, 1);
  assert.equal(lastSent().email, 'new@example.com');
  assert.equal(lastSent().purpose, 'register');
  assert.match(lastSent().code, /^\d{6}$/);
  const registerCode = lastSent().code;
  const stored = await db.emailCode.findUniqueOrThrow({ where: { email_purpose: { email: 'new@example.com', purpose: 'register' } } });
  assert.notEqual(stored.codeHash, registerCode);
  assert.match(stored.codeHash, /^[0-9a-f]{64}$/);
  assert.equal(stored.attempts, 0);
  assert.equal(stored.sends, 1);
  assert.ok(stored.expiresAt.getTime() > Date.now() + 9 * 60 * 1000);

  const resend = await post('/auth/register/code', { email: 'new@example.com' });
  assert.equal(resend.status, 429);
  assert.match(JSON.stringify(await resend.json()), /CODE_TOO_FREQUENT/);
  assert.equal(sent.length, 1);

  const wrongCode = registerCode === '000000' ? '111111' : '000000';
  const badRegister = await post('/auth/register', { email: 'new@example.com', password: 'UserPass-12345', name: 'New', code: wrongCode });
  assert.equal(badRegister.status, 400);
  assert.match(JSON.stringify(await badRegister.json()), /CODE_INVALID/);
  assert.equal(await db.user.count(), 0);
  assert.equal((await db.emailCode.findUniqueOrThrow({ where: { email_purpose: { email: 'new@example.com', purpose: 'register' } } })).attempts, 1);

  const weak = await post('/auth/register', { email: 'new@example.com', password: 'short', name: 'New', code: registerCode });
  assert.equal(weak.status, 400);
  assert.match(JSON.stringify(await weak.json()), /WEAK_PASSWORD/);

  const registered = await post('/auth/register', { email: 'new@example.com', password: 'UserPass-12345', name: 'New', code: registerCode, isAdmin: true });
  assert.equal(registered.status, 201);
  const registeredBody = await registered.json();
  assert.equal(registeredBody.user.email, 'new@example.com');
  assert.equal(registeredBody.user.isAdmin, false);
  const userCookie = cookieFrom(registered);
  assert.ok(userCookie);
  assert.equal((await db.emailCode.count({ where: { email: 'new@example.com', purpose: 'register' } })), 0);

  const existing = await post('/auth/register/code', { email: 'new@example.com' });
  assert.equal(existing.status, 409);
  assert.match(JSON.stringify(await existing.json()), /EMAIL_TAKEN/);
  assert.equal(sent.length, 1);

  const reused = await post('/auth/register', { email: 'new@example.com', password: 'UserPass-12345', code: registerCode });
  assert.equal(reused.status, 409);

  // 2. Too many wrong guesses lock the code, even if the next guess is right.
  assert.equal((await post('/auth/register/code', { email: 'limit@example.com' })).status, 200);
  const limitCode = lastCode('limit@example.com', 'register');
  const limitWrong = limitCode === '000000' ? '111111' : '000000';
  for (let i = 0; i < 4; i += 1) {
    const response = await post('/auth/register', { email: 'limit@example.com', password: 'LimitPass-12345', code: limitWrong });
    assert.equal(response.status, 400);
    assert.match(JSON.stringify(await response.json()), /CODE_INVALID/);
  }
  const fifth = await post('/auth/register', { email: 'limit@example.com', password: 'LimitPass-12345', code: limitWrong });
  assert.equal(fifth.status, 429);
  assert.match(JSON.stringify(await fifth.json()), /CODE_TOO_MANY_ATTEMPTS/);
  const locked = await post('/auth/register', { email: 'limit@example.com', password: 'LimitPass-12345', code: limitCode });
  assert.equal(locked.status, 429);
  assert.match(JSON.stringify(await locked.json()), /CODE_TOO_MANY_ATTEMPTS/);
  assert.equal(await db.user.count({ where: { email: 'limit@example.com' } }), 0);
  assert.equal((await db.emailCode.findUniqueOrThrow({ where: { email_purpose: { email: 'limit@example.com', purpose: 'register' } } })).attempts, 5);

  // 3. Hourly send cap.
  assert.equal((await post('/auth/register/code', { email: 'cap@example.com' })).status, 200);
  await db.emailCode.update({
    where: { email_purpose: { email: 'cap@example.com', purpose: 'register' } },
    data: { sends: 5, windowStartedAt: new Date(Date.now() - 20 * 60 * 1000), sentAt: new Date(Date.now() - 2 * 60 * 1000) },
  });
  const capped = await post('/auth/register/code', { email: 'cap@example.com' });
  assert.equal(capped.status, 429);
  assert.match(JSON.stringify(await capped.json()), /CODE_RATE_LIMITED/);
  assert.equal(sent.filter((entry) => entry.email === 'cap@example.com').length, 1);

  // 4. Expired codes are rejected and deleted.
  assert.equal((await post('/auth/register/code', { email: 'expire@example.com' })).status, 200);
  const expireCode = lastCode('expire@example.com', 'register');
  await db.emailCode.update({
    where: { email_purpose: { email: 'expire@example.com', purpose: 'register' } },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  const expired = await post('/auth/register', { email: 'expire@example.com', password: 'ExpirePass-12345', code: expireCode });
  assert.equal(expired.status, 400);
  assert.match(JSON.stringify(await expired.json()), /CODE_EXPIRED/);
  assert.equal(await db.emailCode.count({ where: { email: 'expire@example.com' } }), 0);

  // 5. Forgot password returns the same response for unknown emails and does not send.
  const sentBeforeUnknown = sent.length;
  const unknown = await post('/auth/password/forgot', { email: 'nobody@example.com' });
  assert.equal(unknown.status, 200);
  assert.deepEqual(await unknown.json(), { ok: true });
  assert.equal(sent.length, sentBeforeUnknown);

  const forgot = await post('/auth/password/forgot', { email: 'new@example.com' });
  assert.equal(forgot.status, 200);
  assert.equal(lastSent().purpose, 'reset');
  assert.equal(lastSent().email, 'new@example.com');
  const resetCode = lastSent().code;
  assert.match(resetCode, /^\d{6}$/);
  const storedReset = await db.emailCode.findUniqueOrThrow({ where: { email_purpose: { email: 'new@example.com', purpose: 'reset' } } });
  assert.notEqual(storedReset.codeHash, resetCode);

  const resetWrong = await post('/auth/password/reset', { email: 'new@example.com', code: resetCode === '000000' ? '111111' : '000000', newPassword: 'ResetPass-12345' });
  assert.equal(resetWrong.status, 400);
  assert.match(JSON.stringify(await resetWrong.json()), /CODE_INVALID/);
  const resetWeak = await post('/auth/password/reset', { email: 'new@example.com', code: resetCode, newPassword: 'short' });
  assert.equal(resetWeak.status, 400);
  assert.match(JSON.stringify(await resetWeak.json()), /WEAK_PASSWORD/);

  const reset = await post('/auth/password/reset', { email: 'new@example.com', code: resetCode, newPassword: 'ResetPass-12345' });
  assert.equal(reset.status, 200);
  assert.deepEqual(await reset.json(), { ok: true });
  assert.equal(cookieFrom(reset), null);
  assert.equal(await db.emailCode.count({ where: { email: 'new@example.com', purpose: 'reset' } }), 0);
  assert.equal((await fetch(base + '/auth/me', { headers: { cookie: userCookie } })).status, 401);
  assert.equal((await post('/auth/login', { email: 'new@example.com', password: 'UserPass-12345' })).status, 401);
  assert.equal((await post('/auth/login', { email: 'new@example.com', password: 'ResetPass-12345' })).status, 200);
  const resetReuse = await post('/auth/password/reset', { email: 'new@example.com', code: resetCode, newPassword: 'AnotherPass-12345' });
  assert.equal(resetReuse.status, 400);
  assert.match(JSON.stringify(await resetReuse.json()), /CODE_INVALID/);

  // 6. A GitHub-only account can add a password through the reset flow.
  await db.user.create({ data: { email: 'github-only@example.com', password: null, githubId: '88001', name: 'GitHub Only' } });
  assert.equal((await post('/auth/password/forgot', { email: 'github-only@example.com' })).status, 200);
  const githubResetCode = lastCode('github-only@example.com', 'reset');
  assert.match(githubResetCode, /^\d{6}$/);
  const githubReset = await post('/auth/password/reset', { email: 'github-only@example.com', code: githubResetCode, newPassword: 'GitHubPass-12345' });
  assert.equal(githubReset.status, 200);
  assert.equal((await post('/auth/login', { email: 'github-only@example.com', password: 'GitHubPass-12345' })).status, 200);
});
