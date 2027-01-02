const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { PrismaClient } = require('@prisma/client');
const { createAssetsTestDb } = require('./helpers/assets-test-db.cjs');

const MIGRATION_SQL = readFileSync(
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

const M2_TABLES = [
  'CreatorProfile',
  'Distribution',
  'ShareGrant',
  'ShareEntry',
  'Report',
  'WorkAppeal',
  'ModerationLog',
  'Work',
  'WorkVersion',
];

async function schemaSignature(db, tables) {
  const result = {};
  for (const table of tables) {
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

async function m1Snapshot(db) {
  return {
    users: await db.$queryRawUnsafe(
      'SELECT id,email,name,"isAdmin",CAST("createdAt" AS TEXT) AS createdAt FROM "User" ORDER BY id',
    ),
    favorite: await db.$queryRawUnsafe(
      'SELECT id,"userId",slug,CAST("createdAt" AS TEXT) AS createdAt FROM "EffectFavorite" ORDER BY id',
    ),
    works: await db.$queryRawUnsafe(
      'SELECT id,"ownerId",kind,visibility,revision,"draftVersionId","publishedVersionId",CAST("updatedAt" AS TEXT) AS updatedAt FROM "Work" ORDER BY id',
    ),
    versions: await db.$queryRawUnsafe(
      'SELECT id,"workId",number,title,description,tags,"licenseRef","sourceVersionId","rootRef","changeNote",CAST("createdAt" AS TEXT) AS createdAt FROM "WorkVersion" ORDER BY id',
    ),
    presets: await db.$queryRawUnsafe(
      'SELECT "versionId","targetKind","catalogSlug","specRef","runtimeRef",params,stack,variant,"promptLang" FROM "PresetSettings" ORDER BY "versionId"',
    ),
    entries: await db.$queryRawUnsafe(
      'SELECT id,"collectionVersionId","entryKey",position,"targetKind","catalogSlug","targetWorkId","targetPresetVersionId","targetVersionRef","targetKey","targetTitle",scene,"settingsSnapshot" FROM "CollectionEntry" ORDER BY id',
    ),
    notes: await db.$queryRawUnsafe(
      'SELECT id,"ownerId","workId","entryKey",text FROM "PrivateNote" ORDER BY id',
    ),
  };
}

test('M2 migration upgrades an M1 database, keeps old rows private and matches a fresh schema', async (t) => {
  const legacy = createAssetsTestDb('community-legacy-');
  const fresh = createAssetsTestDb('community-fresh-');
  const legacyDb = new PrismaClient({ datasources: { db: { url: legacy.url } } });
  const freshDb = new PrismaClient({ datasources: { db: { url: fresh.url } } });
  const previousUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = legacy.url;
  t.after(async () => {
    await legacyDb.$disconnect();
    await freshDb.$disconnect();
    legacy.cleanup();
    fresh.cleanup();
    if (previousUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousUrl;
  });

  const fixed = new Date('2026-12-01T08:09:10.000Z');
  // Start from a full schema, seed M1 rows, then remove every M2 object so the
  // test exercises the real incremental SQL rather than a hand-built stub.
  await legacyDb.user.createMany({
    data: [
      {
        id: 'legacy-a',
        email: 'legacy-a@example.com',
        name: '旧账号甲',
        createdAt: fixed,
      },
      {
        id: 'legacy-b',
        email: 'legacy-b@example.com',
        name: '旧账号乙',
        createdAt: fixed,
      },
    ],
  });
  await legacyDb.effectFavorite.create({
    data: {
      id: 'fav-legacy',
      userId: 'legacy-b',
      slug: 'magnetic-button',
      createdAt: fixed,
    },
  });
  await legacyDb.work.create({
    data: {
      id: 'pre_legacy_a',
      ownerId: 'legacy-a',
      kind: 'preset',
      visibility: 'private',
      revision: 2,
      draftVersionId: 'ver_legacy_a2',
      createdAt: fixed,
      updatedAt: fixed,
    },
  });
  await legacyDb.workVersion.create({
    data: {
      id: 'ver_legacy_a1',
      workId: 'pre_legacy_a',
      number: 1,
      title: '旧账号预设',
      description: '第一版',
      tags: '["旧"]',
      createdAt: fixed,
      preset: {
        create: {
          targetKind: 'catalog',
          catalogSlug: 'magnetic-button',
          specRef: 'spec_legacy',
          params: '{"radius":140,"glow":false}',
          stack: 'vue',
          variant: 'compact',
          promptLang: 'zh',
        },
      },
    },
  });
  await legacyDb.workVersion.create({
    data: {
      id: 'ver_legacy_a2',
      workId: 'pre_legacy_a',
      number: 2,
      title: '旧账号预设',
      description: '第二版',
      tags: '["旧","第二版"]',
      createdAt: fixed,
      preset: {
        create: {
          targetKind: 'catalog',
          catalogSlug: 'magnetic-button',
          specRef: 'spec_legacy',
          params: '{"radius":150,"glow":false}',
          stack: 'vue',
          variant: 'compact',
          promptLang: 'zh',
        },
      },
    },
  });
  await legacyDb.work.create({
    data: {
      id: 'col_legacy_a',
      ownerId: 'legacy-a',
      kind: 'collection',
      visibility: 'private',
      revision: 1,
      draftVersionId: 'ver_col_a',
      createdAt: fixed,
      updatedAt: fixed,
    },
  });
  await legacyDb.workVersion.create({
    data: {
      id: 'ver_col_a',
      workId: 'col_legacy_a',
      number: 1,
      title: '旧合集',
      description: '迁移前合集',
      tags: '[]',
      createdAt: fixed,
    },
  });
  await legacyDb.collectionEntry.create({
    data: {
      id: 'ent_legacy_a',
      collectionVersionId: 'ver_col_a',
      entryKey: 'item_legacy',
      position: 0,
      targetKind: 'preset',
      catalogSlug: 'magnetic-button',
      targetWorkId: 'pre_legacy_a',
      targetPresetVersionId: 'ver_legacy_a2',
      targetVersionRef: 'ver_legacy_a2',
      targetKey: 'preset:pre_legacy_a:ver_legacy_a2',
      targetTitle: '旧账号预设',
      scene: '旧场景',
      settingsSnapshot:
        '{"target":{"kind":"catalog","slug":"magnetic-button","specRef":"spec_legacy","runtimeRef":null},"params":{"radius":150,"glow":false},"stack":"vue","variant":"compact","promptLang":"zh","title":"旧账号预设"}',
      createdAt: fixed,
    },
  });
  await legacyDb.privateNote.create({
    data: {
      id: 'note_legacy_a',
      ownerId: 'legacy-a',
      workId: 'col_legacy_a',
      entryKey: 'item_legacy',
      text: '只属于旧账号的备注',
      createdAt: fixed,
      updatedAt: fixed,
    },
  });

  // Remove everything M2 adds, restoring the exact M1 shape.
  await legacyDb.$executeRawUnsafe('DROP TABLE "ShareEntry"');
  await legacyDb.$executeRawUnsafe('DROP TABLE "ShareGrant"');
  await legacyDb.$executeRawUnsafe('DROP TABLE "Distribution"');
  await legacyDb.$executeRawUnsafe('DROP TABLE "Report"');
  await legacyDb.$executeRawUnsafe('DROP TABLE "WorkAppeal"');
  await legacyDb.$executeRawUnsafe('DROP TABLE "ModerationLog"');
  await legacyDb.$executeRawUnsafe('DROP TABLE "CreatorProfile"');
  await legacyDb.$executeRawUnsafe(
    'DROP INDEX "Work_kind_visibility_moderation_firstPublishedAt_id_idx"',
  );
  for (const column of [
    'moderation',
    'moderationReason',
    'moderationAt',
    'moderationBy',
    'firstPublishedAt',
  ]) {
    await legacyDb.$executeRawUnsafe(
      `ALTER TABLE "Work" DROP COLUMN "${column}"`,
    );
  }
  await legacyDb.$executeRawUnsafe(
    'ALTER TABLE "WorkVersion" DROP COLUMN "sourceLicenseRef"',
  );

  const before = await m1Snapshot(legacyDb);
  assert.equal(before.works.length, 2);
  assert.equal(before.versions.length, 3);
  assert.equal(before.entries.length, 1);
  assert.equal(before.notes.length, 1);
  await applyMigration(legacyDb);
  const after = await m1Snapshot(legacyDb);
  assert.deepEqual(after, before);
  assert.deepEqual(
    await legacyDb.$queryRawUnsafe('PRAGMA foreign_key_check'),
    [],
  );
  assert.deepEqual(
    await legacyDb.$queryRawUnsafe('PRAGMA integrity_check'),
    [{ integrity_check: 'ok' }],
  );

  // Existing rows stay private and unrestricted; no implicit profile appears.
  const works = await legacyDb.$queryRawUnsafe(
    'SELECT id,visibility,moderation,moderationReason,moderationBy,CAST("firstPublishedAt" AS TEXT) AS firstPublishedAt,"publishedVersionId" FROM "Work" ORDER BY id',
  );
  assert.deepEqual(works, [
    {
      id: 'col_legacy_a',
      visibility: 'private',
      moderation: 'ok',
      moderationReason: null,
      moderationBy: null,
      firstPublishedAt: null,
      publishedVersionId: null,
    },
    {
      id: 'pre_legacy_a',
      visibility: 'private',
      moderation: 'ok',
      moderationReason: null,
      moderationBy: null,
      firstPublishedAt: null,
      publishedVersionId: null,
    },
  ]);
  const versions = await legacyDb.$queryRawUnsafe(
    'SELECT id,"sourceLicenseRef" FROM "WorkVersion" ORDER BY id',
  );
  assert.ok(versions.every((version) => version.sourceLicenseRef === null));
  assert.equal(await legacyDb.creatorProfile.count(), 0);
  assert.equal(await legacyDb.distribution.count(), 0);
  assert.equal(await legacyDb.shareGrant.count(), 0);
  assert.equal(await legacyDb.report.count(), 0);
  assert.equal(await legacyDb.workAppeal.count(), 0);
  assert.equal(await legacyDb.moderationLog.count(), 0);
  assert.equal(await legacyDb.privateNote.count(), 1);
  assert.equal(
    await legacyDb.effectFavorite.count({ where: { userId: 'legacy-b' } }),
    1,
  );

  const migratedSignature = await schemaSignature(legacyDb, M2_TABLES);
  const freshSignature = await schemaSignature(freshDb, M2_TABLES);
  assert.deepEqual(migratedSignature, freshSignature);

  // Account deletion still cascades after the upgrade without touching the
  // other account's rows.
  await legacyDb.user.delete({ where: { id: 'legacy-a' } });
  assert.equal(await legacyDb.work.count({ where: { ownerId: 'legacy-a' } }), 0);
  assert.equal(await legacyDb.work.count({ where: { ownerId: 'legacy-b' } }), 0);
  assert.equal(await legacyDb.effectFavorite.count({ where: { userId: 'legacy-b' } }), 1);
});
