const assert = require('node:assert/strict');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const { UnauthorizedException } = require('@nestjs/common');
const { PrismaClient } = require('@prisma/client');

test('concurrent favorite and like writes keep one row and report one change', async (t) => {
  process.env.DATABASE_URL = 'file:' + join(mkdtempSync(join(tmpdir(), 'fc-reactions-')), 'test.db');
  const { ReactionsService } = require('../dist/reactions/reactions.service');
  const db = new PrismaClient();
  t.after(async () => {
    await db.$disconnect();
  });

  await db.$executeRawUnsafe(
    'CREATE TABLE "User" ("id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "password" TEXT, "name" TEXT, "avatarUrl" TEXT, "githubId" TEXT UNIQUE, "isAdmin" BOOLEAN NOT NULL DEFAULT false, "sessionVersion" INTEGER NOT NULL DEFAULT 0, "lastLoginAt" DATETIME, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)',
  );
  for (const [table, constraint] of [
    ['EffectFavorite', 'EffectFavorite_userId_fkey'],
    ['EffectLike', 'EffectLike_userId_fkey'],
  ]) {
    await db.$executeRawUnsafe(
      `CREATE TABLE "${table}" ("id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL, "slug" TEXT NOT NULL, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "${constraint}" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);`,
    );
    await db.$executeRawUnsafe(
      `CREATE UNIQUE INDEX "${table}_userId_slug_key" ON "${table}"("userId", "slug");`,
    );
    await db.$executeRawUnsafe(`CREATE INDEX "${table}_slug_idx" ON "${table}"("slug");`);
    await db.$executeRawUnsafe(
      `CREATE INDEX "${table}_userId_createdAt_idx" ON "${table}"("userId", "createdAt");`,
    );
  }

  const user = await db.user.create({ data: { email: 'reaction-race@example.com' } });
  const events = [];
  const service = new ReactionsService(db, {
    recordReactionEvent: async (event) => {
      events.push(event);
    },
  });
  const slug = 'magnetic-button';
  const tracking = { locale: 'en' };

  const favorites = await Promise.all([
    service.setFavorite(user.id, slug, true, tracking),
    service.setFavorite(user.id, slug, true, tracking),
  ]);
  for (const result of favorites) {
    assert.deepEqual([result.favorited, result.favoriteCount, result.liked], [true, 1, false]);
  }
  assert.equal(await db.effectFavorite.count({ where: { userId: user.id, slug } }), 1);
  assert.equal(events.filter((event) => event.kind === 'favorite' && event.active).length, 1);

  const likes = await Promise.all([
    service.setLike(user.id, slug, true, tracking),
    service.setLike(user.id, slug, true, tracking),
  ]);
  for (const result of likes) {
    assert.deepEqual([result.favorited, result.liked, result.likeCount], [true, true, 1]);
  }
  assert.equal(await db.effectLike.count({ where: { userId: user.id, slug } }), 1);
  assert.equal(events.filter((event) => event.kind === 'like' && event.active).length, 1);

  const removals = await Promise.all([
    service.setFavorite(user.id, slug, false, tracking),
    service.setFavorite(user.id, slug, false, tracking),
  ]);
  for (const result of removals) {
    assert.deepEqual([result.favorited, result.favoriteCount], [false, 0]);
  }
  assert.equal(events.filter((event) => event.kind === 'favorite' && !event.active).length, 1);

  await assert.rejects(
    service.setFavorite('missing-user', slug, true, tracking),
    (error) => error instanceof UnauthorizedException,
  );
  await assert.rejects(
    service.setLike('missing-user', slug, true, tracking),
    (error) => error instanceof UnauthorizedException,
  );

  const listUser = await db.user.create({ data: { email: 'reaction-list@example.com' } });
  await db.effectFavorite.createMany({
    data: [
      { userId: listUser.id, slug: 'saved-earlier', createdAt: new Date('2026-01-01T00:00:00.000Z') },
      { userId: listUser.id, slug: 'saved-later', createdAt: new Date('2026-01-02T00:00:00.000Z') },
      { userId: user.id, slug: 'another-user', createdAt: new Date('2026-01-03T00:00:00.000Z') },
    ],
  });
  await db.effectLike.createMany({
    data: [
      { userId: listUser.id, slug: 'liked-earlier', createdAt: new Date('2026-01-01T00:00:00.000Z') },
      { userId: listUser.id, slug: 'liked-later', createdAt: new Date('2026-01-02T00:00:00.000Z') },
    ],
  });
  assert.deepEqual(await service.listFavoriteSlugs(listUser.id), ['saved-later', 'saved-earlier']);
  assert.deepEqual(await service.listLikeSlugs(listUser.id), ['liked-later', 'liked-earlier']);
  assert.deepEqual(await service.listLikeSlugs(user.id), ['magnetic-button']);
});
