'use strict';
// FeelCurve admin account maintenance. Never commit generated credentials.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) { out[key] = next; i += 1; }
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const command = args._[0] || 'help';
if (typeof args.db === 'string') process.env.DATABASE_URL = 'file:' + path.resolve(args.db);
loadEnv();
if (!process.env.DATABASE_URL) {
  process.stderr.write('DATABASE_URL is not set.\n');
  process.exit(1);
}
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function randomPassword() {
  // 32 URL-safe characters from 24 random bytes (192 bits of entropy).
  return crypto.randomBytes(24).toString('base64url');
}

function randomEmail() {
  return 'admin-' + crypto.randomBytes(4).toString('hex') + '@feelcurve.com';
}

function validEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function writeCredentialFile(outPath, payload) {
  const resolved = path.resolve(outPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true, mode: 0o700 });
  fs.writeFileSync(resolved, JSON.stringify(payload, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });
  try { fs.chmodSync(resolved, 0o600); } catch { /* best effort on platforms without POSIX modes */ }
  return resolved;
}

function emitCredentials(email, password, extra) {
  const payload = {
    service: 'FeelCurve Admin',
    loginUrl: 'https://feelcurve.com/login?next=/admin',
    adminUrl: 'https://feelcurve.com/admin',
    email,
    password,
    ...extra,
    generatedAt: new Date().toISOString(),
    note: 'Keep private. Delete this file after storing the password in a password manager.',
  };
  if (typeof args.out === 'string' && args.out.length > 0) {
    const written = writeCredentialFile(args.out, payload);
    process.stdout.write(JSON.stringify({ email, output: written, ...extra }) + '\n');
  } else if (args['print-password'] === true) {
    process.stdout.write(JSON.stringify(payload) + '\n');
  } else {
    process.stderr.write('Refusing to print a password. Pass --out <private file> or --print-password.\n');
    process.exit(2);
  }
}

async function findTarget() {
  const email = typeof args.email === 'string' ? args.email.trim().toLowerCase() : undefined;
  const id = typeof args.id === 'string' ? args.id : undefined;
  if (!email && !id) throw new Error('Pass --email <address> or --id <user id>.');
  const user = await prisma.user.findUnique({ where: email ? { email } : { id } });
  if (!user) throw new Error('Admin account not found.');
  return user;
}

async function main() {
  if (command === 'create') {
    const email = (typeof args.email === 'string' ? args.email : randomEmail()).trim().toLowerCase();
    if (!validEmail(email)) throw new Error('Invalid email address.');
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error('An account with this email already exists.');
    const password = randomPassword();
    const hash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, password: hash, name: 'FeelCurve Admin', isAdmin: true, sessionVersion: 0 },
      select: { id: true, email: true, createdAt: true },
    });
    emitCredentials(user.email, password, { userId: user.id, createdAt: user.createdAt.toISOString(), action: 'created' });
    return;
  }
  if (command === 'reset-password' || command === 'reset') {
    const user = await findTarget();
    if (!user.isAdmin) throw new Error('Target account is not an administrator.');
    const password = randomPassword();
    const hash = await bcrypt.hash(password, 12);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { password: hash, sessionVersion: { increment: 1 } },
      select: { id: true, email: true, sessionVersion: true },
    });
    emitCredentials(updated.email, password, { userId: updated.id, sessionVersion: updated.sessionVersion, action: 'password_reset', sessionsRevoked: true });
    return;
  }
  if (command === 'revoke-sessions') {
    const user = await findTarget();
    const updated = await prisma.user.update({ where: { id: user.id }, data: { sessionVersion: { increment: 1 } }, select: { id: true, email: true, sessionVersion: true } });
    process.stdout.write(JSON.stringify({ ...updated, action: 'sessions_revoked' }) + '\n');
    return;
  }
  if (command === 'disable') {
    const user = await findTarget();
    const updated = await prisma.user.update({ where: { id: user.id }, data: { isAdmin: false, sessionVersion: { increment: 1 } }, select: { id: true, email: true, isAdmin: true, sessionVersion: true } });
    process.stdout.write(JSON.stringify({ ...updated, action: 'admin_disabled' }) + '\n');
    return;
  }
  if (command === 'enable') {
    const user = await findTarget();
    const updated = await prisma.user.update({ where: { id: user.id }, data: { isAdmin: true, sessionVersion: { increment: 1 } }, select: { id: true, email: true, isAdmin: true, sessionVersion: true } });
    process.stdout.write(JSON.stringify({ ...updated, action: 'admin_enabled' }) + '\n');
    return;
  }
  if (command === 'list') {
    const admins = await prisma.user.findMany({ where: { isAdmin: true }, select: { id: true, email: true, name: true, createdAt: true, lastLoginAt: true }, orderBy: { createdAt: 'asc' } });
    process.stdout.write(JSON.stringify(admins, null, 2) + '\n');
    return;
  }
  process.stdout.write([
    'FeelCurve admin accounts',
    '  node scripts/admin-account.cjs create [--email <email>] --out <private-file>',
    '  node scripts/admin-account.cjs reset-password --email <email> --out <private-file>',
    '  node scripts/admin-account.cjs revoke-sessions --email <email>',
    '  node scripts/admin-account.cjs disable --email <email>',
    '  node scripts/admin-account.cjs enable --email <email>',
    '  node scripts/admin-account.cjs list',
    'Optional: --db <sqlite-file> to target a database file directly.',
    ''].join('\n'));
}

main().catch((err) => { process.stderr.write((err && err.message ? err.message : String(err)) + '\n'); process.exitCode = 1; }).finally(() => prisma.$disconnect());
