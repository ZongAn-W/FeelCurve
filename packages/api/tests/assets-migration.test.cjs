const assert = require('node:assert/strict');
const { mkdirSync, readFileSync, rmSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { join, resolve } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { createAssetsTestDb } = require('./helpers/assets-test-db.cjs');

const MIGRATION_SQL = readFileSync(
  join(__dirname, '../prisma/changes/20270102_user_assets.sql'),
  'utf8',
);
const M2_MIGRATION_SQL = readFileSync(
  join(__dirname, '../prisma/changes/20270103_identity_sharing_community.sql'),
  'utf8',
);

function statements(sql) {
  return sql
    .split(';')
    .map((part) =>
      part
        .split('\n')
        .filter((line) => !line.trim().startsWith('--'))
        .join('\n')
        .trim(),
    )
    .filter(Boolean);
}

async function applyMigration(db) {
  for (const statement of statements(MIGRATION_SQL)) {
    await db.$executeRawUnsafe(statement);
  }
}

async function applyM2Migration(db) {
  for (const statement of statements(M2_MIGRATION_SQL)) {
    await db.$executeRawUnsafe(statement);
  }
}

const ASSET_TABLES = [
  'Work',
  'WorkVersion',
  'PresetSettings',
  'CollectionEntry',
  'PrivateNote',
  'AssetIdempotency',
];

async function schemaSignature(db) {
  const result = {};
  for (const table of ASSET_TABLES) {
    const columns = await db.$queryRawUnsafe(`PRAGMA table_info("${table}")`);
    const foreignKeys = await db.$queryRawUnsafe(
      `PRAGMA foreign_key_list("${table}")`,
    );
    const indexList = await db.$queryRawUnsafe(`PRAGMA index_list("${table}")`);
    const indexes = [];
    for (const index of indexList) {
      if (index.origin === 'pk') continue;
      const info = await db.$queryRawUnsafe(
        `PRAGMA index_info("${index.name.replace(/"/g, '""')}")`,
      );
      indexes.push({
        unique: Boolean(index.unique),
        origin: index.origin,
        columns: info
          .sort((a, b) => Number(a.seqno) - Number(b.seqno))
          .map((column) => column.name),
      });
    }
    indexes.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    result[table] = {
      columns: columns
        .map((column) => ({
          name: column.name,
          type: column.type,
          notnull: Boolean(column.notnull),
          defaultValue: column.dflt_value,
          pk: Number(column.pk),
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      foreignKeys: foreignKeys
        .map((key) => ({
          table: key.table,
          from: key.from,
          to: key.to,
          onUpdate: key.on_update,
          onDelete: key.on_delete,
        }))
        .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
      indexes,
    };
  }
  return result;
}

test('M1 migration upgrades an existing database with the same schema and preserves old rows', async (t) => {
  const prismaDir = resolve(__dirname, '../prisma');
  const localDir = join(
    prismaDir,
    `.tmp-assets-migration-${randomUUID().slice(0, 8)}`,
  );
  mkdirSync(localDir, { recursive: true });
  const dbPath = join(localDir, 'legacy.db');
  const previousUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'file:' + dbPath;
  const db = new PrismaClient();
  const fresh = createAssetsTestDb('assets-fresh-');
  const freshDb = new PrismaClient({
    datasources: { db: { url: fresh.url } },
  });
  t.after(async () => {
    await db.$disconnect();
    await freshDb.$disconnect();
    fresh.cleanup();
    rmSync(localDir, { recursive: true, force: true });
    if (previousUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousUrl;
  });

  // A pre-M1 database with user rows, favorites, likes, legacy submissions
  // and a catalog item. The asset migration must not rewrite any of them.
  await db.$executeRawUnsafe(
    'CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "isAdmin" BOOLEAN NOT NULL DEFAULT false, "sessionVersion" INTEGER NOT NULL DEFAULT 0, "lastLoginAt" DATETIME, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
  );
  await db.$executeRawUnsafe(
    'CREATE TABLE "Effect" ("id" TEXT NOT NULL PRIMARY KEY, "slug" TEXT NOT NULL UNIQUE, "title" TEXT NOT NULL, "authorId" TEXT, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
  );
  await db.$executeRawUnsafe(
    'CREATE TABLE "EffectFavorite" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE)',
  );
  await db.$executeRawUnsafe(
    'CREATE UNIQUE INDEX "EffectFavorite_userId_slug_key" ON "EffectFavorite"("userId", "slug")',
  );
  await db.$executeRawUnsafe(
    'CREATE TABLE "EffectLike" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "EffectLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE)',
  );
  await db.$executeRawUnsafe(
    'CREATE UNIQUE INDEX "EffectLike_userId_slug_key" ON "EffectLike"("userId", "slug")',
  );
  await db.$executeRawUnsafe(
    'CREATE TABLE "CatalogItem" ("number" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT, "slug" TEXT NOT NULL, "builtin" BOOLEAN NOT NULL DEFAULT false, "status" TEXT NOT NULL DEFAULT \'draft\', "revision" INTEGER NOT NULL DEFAULT 1, "published" TEXT, "draft" TEXT, "custom" BOOLEAN NOT NULL DEFAULT false, "rating" TEXT, "ratingRev" INTEGER NOT NULL DEFAULT 0, "reviewedAt" DATETIME, "firstLive" DATETIME, "updatedAt" DATETIME NOT NULL)',
  );
  await db.$executeRawUnsafe(
    'CREATE UNIQUE INDEX "CatalogItem_slug_key" ON "CatalogItem"("slug")',
  );

  const legacyTimestamp = '2026-01-02 03:04:05.000';
  const created = new Date('2026-01-02T03:04:05.000Z');
  await db.user.createMany({
    data: [
      { id: 'legacy-a', email: 'legacy-a@example.com', name: '甲', createdAt: created },
      { id: 'legacy-b', email: 'legacy-b@example.com', name: '乙', createdAt: created },
    ],
  });
  await db.effect.create({
    data: {
      id: 'eff-1',
      slug: 'legacy-effect',
      title: 'Legacy effect',
      authorId: 'legacy-a',
      createdAt: created,
    },
  });
  await db.effectFavorite.createMany({
    data: [
      { id: 'fav-1', userId: 'legacy-a', slug: 'magnetic-button', createdAt: created },
      { id: 'fav-2', userId: 'legacy-b', slug: 'spotlight-card', createdAt: created },
    ],
  });
  await db.effectLike.create({
    data: {
      id: 'like-1',
      userId: 'legacy-a',
      slug: 'magnetic-button',
      createdAt: created,
    },
  });
  await db.$executeRawUnsafe(
    `INSERT INTO "CatalogItem" ("slug","builtin","status","revision","updatedAt") VALUES ('magnetic-button',1,'live',2,?)`,
    legacyTimestamp,
  );

  const snapshot = async () => ({
    users: await db.$queryRawUnsafe(
      'SELECT id,email,name,CAST("createdAt" AS TEXT) AS createdAt FROM "User" ORDER BY id',
    ),
    effects: await db.$queryRawUnsafe(
      'SELECT id,slug,title,authorId,CAST("createdAt" AS TEXT) AS createdAt FROM "Effect" ORDER BY id',
    ),
    favorites: await db.$queryRawUnsafe(
      'SELECT id,userId,slug,CAST("createdAt" AS TEXT) AS createdAt FROM "EffectFavorite" ORDER BY id',
    ),
    likes: await db.$queryRawUnsafe(
      'SELECT id,userId,slug,CAST("createdAt" AS TEXT) AS createdAt FROM "EffectLike" ORDER BY id',
    ),
    catalog: await db.$queryRawUnsafe(
      'SELECT number,slug,builtin,status,revision,CAST("updatedAt" AS TEXT) AS updatedAt FROM "CatalogItem" ORDER BY number',
    ),
  });
  const before = await snapshot();

  await applyMigration(db);
  // Add-only statements are safe to retry during an interrupted rollout.
  await applyMigration(db);
  assert.deepEqual(await snapshot(), before);
  assert.deepEqual(await db.$queryRawUnsafe('PRAGMA foreign_key_check'), []);
  assert.deepEqual(await db.$queryRawUnsafe('PRAGMA integrity_check'), [
    { integrity_check: 'ok' },
  ]);

  // Fresh schema now includes M2; apply its additive migration once so the
  // upgraded Work and WorkVersion shapes match the current schema.
  await applyM2Migration(db);
  assert.deepEqual(await db.$queryRawUnsafe('PRAGMA foreign_key_check'), []);
  assert.deepEqual(await db.$queryRawUnsafe('PRAGMA integrity_check'), [
    { integrity_check: 'ok' },
  ]);

  // A fresh schema and the upgraded schema expose the same columns, indexes,
  // defaults, uniqueness and foreign-key delete actions.
  assert.deepEqual(
    await schemaSignature(db),
    await schemaSignature(freshDb),
  );

  // Foreign keys remain active after the upgrade: account deletion cascades
  // only the deleted user's assets and leaves the other account intact.
  await db.work.create({
    data: {
      id: 'pre_legacy_a',
      ownerId: 'legacy-a',
      kind: 'preset',
      draftVersionId: 'ver_legacy_a',
    },
  });
  await db.workVersion.create({
    data: {
      id: 'ver_legacy_a',
      workId: 'pre_legacy_a',
      number: 1,
      title: '旧账号预设',
      preset: {
        create: {
          targetKind: 'catalog',
          catalogSlug: 'magnetic-button',
          specRef: 'spec_legacy',
          params: '{"radius":140}',
          stack: 'vue',
          variant: 'compact',
          promptLang: 'zh',
        },
      },
    },
  });
  await db.work.create({
    data: {
      id: 'pre_legacy_b',
      ownerId: 'legacy-b',
      kind: 'preset',
      draftVersionId: 'ver_legacy_b',
    },
  });
  await db.workVersion.create({
    data: {
      id: 'ver_legacy_b',
      workId: 'pre_legacy_b',
      number: 1,
      title: '另一个账号',
    },
  });
  await db.user.delete({ where: { id: 'legacy-a' } });
  assert.equal(await db.work.count({ where: { ownerId: 'legacy-a' } }), 0);
  assert.equal(await db.work.count({ where: { ownerId: 'legacy-b' } }), 1);
  assert.equal(
    await db.effectFavorite.count({ where: { userId: 'legacy-b' } }),
    1,
  );
  // Legacy submission rows are preserved; account deletion handles authorship
  // in AuthService and the asset migration never rewrites that table.
  assert.equal(await db.effect.count({ where: { slug: 'legacy-effect' } }), 1);
});
