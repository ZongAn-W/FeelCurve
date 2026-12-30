const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const test = require('node:test');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const script = join(__dirname, '../scripts/admin-account.cjs');

test('admin CLI only changes accounts when credentials can be delivered', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'fc-admin-cli-'));
  const filename = join(dir, 'selected db.sqlite');
  const fallback = join(dir, 'fallback.db');
  const db = new PrismaClient({ datasourceUrl: 'file:' + filename });
  t.after(async () => {
    await db.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });
  await db.$executeRawUnsafe(`CREATE TABLE "User" (
    "id" TEXT PRIMARY KEY, "email" TEXT UNIQUE NOT NULL, "name" TEXT, "password" TEXT,
    "avatarUrl" TEXT, "githubId" TEXT, "lastLoginAt" DATETIME, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isAdmin" BOOLEAN NOT NULL DEFAULT false, "sessionVersion" INTEGER NOT NULL DEFAULT 0
  )`);
  const run = (args, nodeArgs = []) => {
    const result = spawnSync(process.execPath, [...nodeArgs, script, ...args], {
      cwd: dir, encoding: 'utf8', timeout: 30000, env: { ...process.env, DATABASE_URL: 'file:' + fallback },
    });
    assert.ifError(result.error);
    return result;
  };
  const email = 'admin@example.com';
  const create = ['create', '--email', email, '--db', filename];
  const reset = ['reset-password', '--email', email, '--db=' + filename];
  const output = join(dir, 'private', 'first.json');
  const user = () => db.user.findUnique({ where: { email } });

  assert.equal(run(create).status, 2);
  assert.notEqual(run([...create, '--out']).status, 0);
  assert.notEqual(run([...create, '--out', output, '--print-password']).status, 0);
  assert.notEqual(run([...create, '--db', fallback, '--out', output]).status, 0);
  assert.equal(await user(), null);
  assert.equal(existsSync(output), false);

  const result = run([...create, '--out', output]);
  assert.equal(result.status, 0, result.stderr);
  const original = await user();
  const payload = JSON.parse(readFileSync(output, 'utf8'));
  assert.equal(payload.userId, original.id);
  assert.equal(payload.password.length, 32);
  assert.ok(await bcrypt.compare(payload.password, original.password));
  assert.equal(result.stdout.includes(payload.password), false);
  assert.equal(result.stderr.includes(payload.password), false);
  if (process.platform !== 'win32') {
    assert.equal(statSync(output).mode & 0o777, 0o600);
    assert.equal(statSync(join(dir, 'private')).mode & 0o777, 0o700);
  }

  assert.equal(run(reset).status, 2);
  assert.notEqual(run([...reset, '--out', output]).status, 0);
  assert.notEqual(run([...reset, '--out', join(output, 'blocked.json')]).status, 0);
  assert.deepEqual(JSON.parse(readFileSync(output, 'utf8')), payload);
  assert.deepEqual(await user(), original);

  // Fail the flush after the database mutation to test rollback, not just prevalidation.
  const failFlush = join(dir, 'fail-flush.cjs');
  writeFileSync(failFlush, 'require("node:fs").fsyncSync = () => { throw new Error("Test flush failed"); };');
  const next = join(dir, 'private', 'second.json');
  const failed = run([...reset, '--out', next], ['--require', failFlush]);
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /Test flush failed/);
  assert.equal(existsSync(next), false);
  assert.deepEqual(await user(), original);
  const failedCreate = run(['create', '--db', filename, '--out', next], ['--require', failFlush]);
  assert.notEqual(failedCreate.status, 0);
  assert.match(failedCreate.stderr, /Test flush failed/);
  assert.equal(await db.user.count(), 1);
  assert.equal(existsSync(next), false);
  assert.notEqual(run([...create, '--out', next]).status, 0);
  assert.equal(existsSync(next), false);

  const changed = run([...reset, '--out', next]);
  assert.equal(changed.status, 0, changed.stderr);
  const updated = await user();
  assert.equal(updated.sessionVersion, original.sessionVersion + 1);
  assert.ok(await bcrypt.compare(JSON.parse(readFileSync(next, 'utf8')).password, updated.password));
  const printed = run(['reset', '--id', original.id, '--db', filename, '--print-password']);
  assert.equal(printed.status, 0, printed.stderr);
  assert.ok(await bcrypt.compare(JSON.parse(printed.stdout).password, (await user()).password));
  const list = () => JSON.parse(run(['list', '--db', filename]).stdout);
  assert.equal(list()[0].password, undefined);
  for (const [command, sessionVersion] of [['disable', 3], ['enable', 4], ['revoke-sessions', 5]]) {
    const result = run([command, '--db', filename, '--id', original.id]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).sessionVersion, sessionVersion);
    assert.equal(list().length, command === 'disable' ? 0 : 1);
  }
  assert.equal(existsSync(fallback), false);
});
