'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

// Parse all arguments before consulting DATABASE_URL. A typo must never select
// the configured database in place of the intended backup.
function parseScriptArgs(argv, { values = [], flags = [], command = false } = {}) {
  const options = { db: { type: 'string' } };
  for (const key of values) options[key] = { type: 'string' };
  for (const key of flags) options[key] = { type: 'boolean' };
  const parsed = parseArgs({ args: argv, options, strict: true, allowPositionals: command, tokens: true });
  const seen = new Set();
  for (const token of parsed.tokens) {
    if (token.kind === 'option-terminator') throw new Error('Unexpected argument --.');
    if (token.kind !== 'option') continue;
    if (seen.has(token.name)) throw new Error('Duplicate option --' + token.name + '.');
    seen.add(token.name);
    if (typeof token.value === 'string' && !token.value.trim()) {
      throw new Error('Missing value for --' + token.name + '.');
    }
  }
  if (parsed.positionals.length > 1) throw new Error('Expected a single command.');
  return { ...parsed.values, _: parsed.positionals };
}

// --db paths are relative to the caller. Relative Prisma URLs in .env are
// relative to schema.prisma. Use the same file for Prisma, logs, and locking.
function configureDatabase(db) {
  let file;
  let query = '';
  if (db !== undefined) {
    if (typeof db !== 'string' || !db.trim() || db.includes('?')) {
      throw new Error('Pass a SQLite file path to --db.');
    }
    file = path.resolve(db);
  } else {
    if (process.env.DATABASE_URL === undefined && fs.existsSync('.env')) process.loadEnvFile('.env');
    const url = process.env.DATABASE_URL || '';
    const match = /^file:([^?]+)(\?.*)?$/.exec(url);
    if (!match) throw new Error('Pass --db <file> or set DATABASE_URL to a SQLite file URL.');
    file = path.resolve(__dirname, '..', 'prisma', match[1]);
    query = match[2] || '';
  }
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    throw new Error('SQLite database file not found: ' + file);
  }
  const resolved = fs.realpathSync(file);
  if (resolved.includes('?')) throw new Error('Unexpected ? in SQLite file path.');
  process.env.DATABASE_URL = 'file:' + resolved + query;
  return resolved;
}

module.exports = { parseScriptArgs, configureDatabase };
