const test = require("node:test");
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { PrismaClient } = require("@prisma/client");
const { init, syncOfficial } = require("../scripts/init-catalog.cjs");

test("official catalog sync adds a new snapshot item without changing existing rows", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "fc-catalog-sync-"));
  const file = join(root, "test.db");
  writeFileSync(file, "");
  const db = new PrismaClient({ datasourceUrl: "file:" + file });
  t.after(async () => {
    await db.$disconnect();
    rmSync(root, { recursive: true, force: true });
  });
  const published = JSON.stringify({ spec: { slug: "prism-orbit" }, guide: {}, presets: [], search: [], seo: {}, templates: {}, packageId: null });
  const existing = {
    slug: "existing",
    builtin: true,
    number: 1,
    status: "live",
    published: JSON.stringify({ spec: { slug: "existing" } }),
    rating: '{"scores":[5,5,5,5,5,5]}',
  };
  const seed = {
    items: [
      existing,
      {
        slug: "prism-orbit",
        builtin: true,
        number: 213,
        status: "live",
        published,
        firstLive: "2027-01-02T12:00:00.000Z",
      },
    ],
    history: [],
    featured: [],
  };

  await init(file, { items: [existing], history: [], featured: [] });
  const before = await db.catalogItem.findUnique({ where: { slug: "existing" } });
  const result = await syncOfficial(file, seed, ["prism-orbit", "existing"]);
  assert.deepEqual(result, { added: ["prism-orbit"], skipped: ["existing"] });
  const added = await db.catalogItem.findUnique({ where: { slug: "prism-orbit" } });
  assert.equal(added.number, 213);
  assert.equal(added.builtin, true);
  assert.equal(added.origin, "official");
  assert.equal(added.status, "live");
  assert.equal(added.published, published);
  assert.equal(added.firstLive.toISOString(), "2027-01-02T12:00:00.000Z");
  assert.equal(added.ratingRev, 0);
  assert.deepEqual(
    await db.catalogItem.findUnique({ where: { slug: "existing" } }),
    before,
  );
  assert.deepEqual(await syncOfficial(file, seed, ["prism-orbit"]), {
    added: [],
    skipped: ["prism-orbit"],
  });
  assert.equal(await db.catalogItem.count({ where: { slug: "prism-orbit" } }), 1);
  await assert.rejects(() => syncOfficial(file, seed, ["missing"]), /Not a live official seed item/);
});
