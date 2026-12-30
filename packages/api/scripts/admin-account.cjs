'use strict';
// FeelCurve admin account maintenance. Never commit generated credentials.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { parseScriptArgs, configureDatabase } = require('./database-cli.cjs');

const passwordCommands = ['create', 'reset-password', 'reset'];
const accountCommands = ['disable', 'enable', 'revoke-sessions'];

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

function credentials(password, account) {
  return {
    service: 'FeelCurve Admin',
    loginUrl: 'https://feelcurve.com/login?next=/admin',
    adminUrl: 'https://feelcurve.com/admin',
    password,
    ...account,
    generatedAt: new Date().toISOString(),
    note: 'Keep private. Delete this file after storing the password in a password manager.',
  };
}

async function findTarget(db, args) {
  const user = await db.user.findUnique({
    where: args.email ? { email: args.email.trim().toLowerCase() } : { id: args.id },
    select: { id: true, isAdmin: true },
  });
  if (!user) throw new Error('Admin account not found.');
  return user;
}

async function savePassword(tx, command, args, hash) {
  if (command === 'create') {
    const email = (args.email ?? randomEmail()).trim().toLowerCase();
    const existing = await tx.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) throw new Error('An account with this email already exists.');
    const user = await tx.user.create({
      data: { email, password: hash, name: 'FeelCurve Admin', isAdmin: true, sessionVersion: 0 },
      select: { id: true, email: true, createdAt: true },
    });
    return { email: user.email, userId: user.id, createdAt: user.createdAt.toISOString(), action: 'created' };
  }
  const user = await findTarget(tx, args);
  if (!user.isAdmin) throw new Error('Target account is not an administrator.');
  const updated = await tx.user.update({
    where: { id: user.id },
    data: { password: hash, sessionVersion: { increment: 1 } },
    select: { id: true, email: true, sessionVersion: true },
  });
  return { email: updated.email, userId: updated.id, sessionVersion: updated.sessionVersion, action: 'password_reset', sessionsRevoked: true };
}

async function issueCredentials(prisma, command, args) {
  const output = args.out ? path.resolve(args.out) : null;
  let fd;
  let file;
  const stillReserved = () => {
    const current = fs.lstatSync(output, { throwIfNoEntry: false, bigint: true });
    return current && current.dev === file.dev && current.ino === file.ino;
  };
  let account;
  try {
    if (output) {
      fs.mkdirSync(path.dirname(output), { recursive: true, mode: 0o700 });
      // Reserve a new file before changing any account. Never truncate an existing file.
      fd = fs.openSync(output, 'wx', 0o600);
      file = fs.fstatSync(fd, { bigint: true });
    }
    const password = randomPassword();
    const hash = await bcrypt.hash(password, 12);
    account = await prisma.$transaction(async (tx) => {
      const changed = await savePassword(tx, command, args, hash);
      const payload = JSON.stringify(credentials(password, changed), null, output ? 2 : 0) + '\n';
      // A write or flush error must reject the transaction before it commits.
      if (output) {
        if (!stillReserved()) throw new Error('The credential file changed while preparing the password.');
        fs.writeFileSync(fd, payload);
        fs.fsyncSync(fd);
        fs.closeSync(fd);
        fd = undefined;
        if (!stillReserved()) throw new Error('The credential file was removed or replaced.');
      } else {
        fs.writeFileSync(process.stdout.fd, payload);
      }
      return changed;
    });
  } catch (error) {
    try {
      if (fd !== undefined) fs.closeSync(fd);
    } finally {
      if (file && stillReserved()) fs.rmSync(output, { force: true });
    }
    throw error;
  }
  if (output) process.stdout.write(JSON.stringify({ ...account, output }) + '\n');
}

async function run(prisma, command, args) {
  if (passwordCommands.includes(command)) return issueCredentials(prisma, command, args);
  if (accountCommands.includes(command)) {
    const user = await findTarget(prisma, args);
    const action = { enable: 'admin_enabled', disable: 'admin_disabled', 'revoke-sessions': 'sessions_revoked' }[command];
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { sessionVersion: { increment: 1 }, ...(command === 'revoke-sessions' ? {} : { isAdmin: command === 'enable' }) },
      select: { id: true, email: true, isAdmin: command !== 'revoke-sessions', sessionVersion: true },
    });
    process.stdout.write(JSON.stringify({ ...updated, action }) + '\n');
    return;
  }
  const admins = await prisma.user.findMany({ where: { isAdmin: true }, select: { id: true, email: true, name: true, createdAt: true, lastLoginAt: true }, orderBy: { createdAt: 'asc' } });
  process.stdout.write(JSON.stringify(admins, null, 2) + '\n');
}

async function main() {
  const args = parseScriptArgs(process.argv.slice(2), { command: true, values: ['email', 'id', 'out'], flags: ['print-password'] });
  const command = args._[0] || 'help';
  if (command === 'help') {
    process.stdout.write([
      'FeelCurve admin accounts',
      '  node scripts/admin-account.cjs create [--email <email>] --out <new-private-file>',
      '  node scripts/admin-account.cjs reset-password --email <email> --out <new-private-file>',
      '  node scripts/admin-account.cjs revoke-sessions --email <email>',
      '  node scripts/admin-account.cjs disable --email <email>',
      '  node scripts/admin-account.cjs enable --email <email>',
      '  node scripts/admin-account.cjs list',
      'Use --db <sqlite-file> to target a database file directly.',
      'Only --print-password sends credentials to the terminal. Use it in place of --out.',
      ''].join('\n'));
    return;
  }
  if (![...passwordCommands, ...accountCommands, 'list'].includes(command)) throw new Error('Unknown command.');
  if (passwordCommands.includes(command) && Boolean(args.out) === Boolean(args['print-password'])) {
    process.stderr.write('Pass either --out <new-private-file> or --print-password.\n');
    process.exitCode = 2;
    return;
  }
  if (!passwordCommands.includes(command) && (args.out || args['print-password'])) throw new Error('Unexpected output option.');
  if (command === 'list' && (args.email || args.id)) throw new Error('The list command does not accept an account filter.');
  if (command === 'create' && args.id) throw new Error('Cannot set an ID when creating an administrator.');
  if (command === 'create' && args.email && !validEmail(args.email.trim())) throw new Error('Invalid email address.');
  if (command !== 'list' && command !== 'create' && Boolean(args.email) === Boolean(args.id)) {
    throw new Error('Pass either --email <address> or --id <user id>.');
  }
  configureDatabase(args.db);
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  try {
    await run(prisma, command, args);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { process.stderr.write((err.message || String(err)) + '\n'); process.exitCode = 1; });
