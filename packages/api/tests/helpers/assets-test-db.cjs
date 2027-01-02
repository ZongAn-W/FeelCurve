const { execFileSync } = require('node:child_process');
const { mkdirSync, rmSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { join, relative, resolve } = require('node:path');

const API_ROOT = resolve(__dirname, '../..');
const PRISMA_DIR = join(API_ROOT, 'prisma');
const SCHEMA = join(PRISMA_DIR, 'schema.prisma');
const PRISMA_CLI = join(API_ROOT, 'node_modules/prisma/build/index.js');

/**
 * Create a full disposable schema in a directory next to prisma/schema.prisma.
 * Prisma's SQLite CLI resolves relative file URLs against the schema directory
 * and cannot cross Windows drive letters, so tests keep the temp DB local.
 */
function createAssetsTestDb(prefix = 'fc-assets-') {
  const name = `.tmp-${prefix}${randomUUID().slice(0, 8)}`;
  const dir = join(PRISMA_DIR, name);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'test.db');
  const relativeUrl =
    'file:' + relative(PRISMA_DIR, file).replace(/\\/g, '/');
  execFileSync(
    process.execPath,
    [PRISMA_CLI, 'db', 'push', '--schema', SCHEMA, '--skip-generate'],
    {
      cwd: API_ROOT,
      env: { ...process.env, DATABASE_URL: relativeUrl },
      encoding: 'utf8',
      stdio: 'pipe',
    },
  );
  return {
    dir,
    file,
    url: 'file:' + file,
    cleanup() {
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

module.exports = { createAssetsTestDb };
