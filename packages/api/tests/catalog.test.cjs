const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { PrismaClient } = require("@prisma/client");
const { exportReviews, parseReviews, rateEffect, compareRatings } = require("../dist/catalog/ratings");
const { readArchive } = require("../dist/catalog/archive");
const { zipSync, strToU8 } = require("fflate");
const { ReviewsService } = require("../dist/catalog/reviews.service");
const { CatalogService } = require("../dist/catalog/catalog.service");
const { liveSlugs } = require("../dist/copies/catalog");

test("V2 imports current rows only, preserves bilingual notes and caps grades", () => {
  const md = readFileSync(join(__dirname, "../../../docs/effects/effect-product-review.md"), "utf8");
  const rows = parseReviews(md);
  assert.deepEqual(new Set(rows.map((r) => r.slug)), liveSlugs);
  assert.deepEqual(rateEffect([5, 4, 5, 5, 5, 5]), { grade: "A", total: 95, capped: true });
  assert.equal(rateEffect([5, 1, 5, 5, 5, 5]).grade, "D");
  const sorted = [null, [5, 4, 5, 5, 5, 5], [5, 5, 5, 5, 4, 4], [1, 1, 1, 1, 1, 1]]
    .map((scores, number) => ({ number, result: scores ? rateEffect(scores) : null }))
    .sort(compareRatings);
  assert.deepEqual(
    sorted.map((r) => r.result?.grade),
    ["S", "A", "D", undefined],
  );
  const first = rows[0];
  first.rating.notes[0] = "甲|乙\n<br>&#124;";
  const markdown = exportReviews([
    { ...first, name: { zh: "测试", en: "Test" }, count: 4, reviewedAt: null, ratingRev: 9 },
  ]);
  const result = parseReviews(markdown)[0];
  assert.deepEqual(result.rating, first.rating);
  assert.equal(result.revision, 9);
  assert.throws(() => parseReviews(markdown.replace("| 5 |", "| 6 |")), /INVALID_SCORE/);
  assert.throws(() => parseReviews(markdown + markdown));
});
test("ZIP rejects traversal, scripts and missing files", () => {
  const base = {
    "manifest.json": strToU8('{"slug":"sample"}'),
    "Component.tsx": strToU8("x"),
    "Demo.tsx": strToU8("x"),
    LICENSE: strToU8("test"),
  };
  assert.equal(readArchive(zipSync(base)).manifest.slug, "sample");
  for (const path of ["../x.ts", "C:/x.ts", "a.html", "x.ps1", "x/.env", "x.zip"])
    assert.throws(() => readArchive(zipSync({ ...base, [path]: strToU8("test") })));
  assert.throws(() => readArchive(zipSync({})));
});
test("ratings preview, atomic changes, stale undo, discard and soft deletion", async (t) => {
  const temp = mkdtempSync(join(tmpdir(), "fc-catalog-"));
  const db = new PrismaClient({ datasourceUrl: "file:" + join(temp, "test.db") });
  const before = [...liveSlugs];
  t.after(async () => {
    await db.$disconnect();
    liveSlugs.clear();
    before.forEach((x) => liveSlugs.add(x));
    rmSync(temp, { recursive: true, force: true });
  });
  for (const name of ["20270101_catalog.sql", "20270102_effect_origin.sql"]) {
    const sql = readFileSync(join(__dirname, "../prisma/changes", name), "utf8");
    for (const part of sql.split(";")) if (part.trim()) await db.$executeRawUnsafe(part);
  }
  const reviews = new ReviewsService(db),
    catalog = new CatalogService(db);
  await db.catalogLayout.create({ data: { id: 1, featured: '["test-a","test-b"]' } });
  const both = { zh: "测试", en: "Test" };
  const stack = {
    label: "test",
    context: both,
    files: ["x.ts"],
    deps: [],
    depsNote: both,
    notes: { zh: [], en: [] },
  };
  const content = (slug) => ({
    spec: {
      name: { zh: slug, en: slug },
      slug,
      params: ["a", "b"].map((key) => ({
        kind: "number",
        key,
        label: both,
        unit: "",
        default: 1,
        min: 0,
        max: 2,
        step: 1,
      })),
      tags: [],
      category: "text",
      status: "live",
      tagline: both,
      description: both,
      sourcePath: "Component.tsx",
      stacks: { react: stack, gsap: stack, vanilla: stack, vue: stack },
      verified: { status: "pending" },
      checklist: { zh: Array(7).fill("中"), en: Array(7).fill("Test") },
    },
    guide: {
      scenarios: Array(5).fill(both),
      limit: both,
      param: "a",
      tip: both,
      notes: [both, both],
      related: [],
    },
    search: [],
    presets: ["short", "long"].map((id) => ({ id, label: both, params: {} })),
    seo: { zh: { title: "中", description: "中" }, en: { title: "Test", description: "test" } },
    templates: {},
    packageId: null,
  });
  for (const slug of ["test-a", "test-b"])
    await db.catalogItem.create({
      data: { slug, status: "live", builtin: true, published: JSON.stringify(content(slug)) },
    });
  await catalog.sync();
  const md = await reviews.export({});
  const next = parseReviews(md).map((r) => ({
    ...r,
    ratingRev: 0,
    reviewedAt: null,
    name: content(r.slug).spec.name,
    count: 0,
    rating: { scores: [4, 4, 4, 4, 4, 4], scene: "foo", notes: ["中", "en"] },
  }));
  const markdown = exportReviews(next);
  const { token, changes } = await reviews.import("admin", { markdown });
  assert.equal(changes.length, 2);
  assert.equal((await catalog.get("test-a")).rating, null);
  const { batch } = await reviews.import("admin", { markdown, confirm: token });
  assert.equal((await catalog.get("test-b")).result.total, 80);
  await reviews.undo("admin", batch);
  assert.equal((await catalog.get("test-a")).rating, null);
  await assert.rejects(() => reviews.import("admin", { markdown, confirm: token }));
  const updated = exportReviews(next.map((r) => ({ ...r, ratingRev: 2 })));
  const second = await reviews.import("admin", {
    markdown: updated,
    confirm: (await reviews.import("admin", { markdown: updated })).token,
  });
  await reviews.save("admin", { slug: "test-b", revision: 3, next: { ...next[1].rating, scene: "changed" } });
  await assert.rejects(() => reviews.undo("admin", second.batch));
  assert.equal((await catalog.get("test-a")).result.total, 80);
  const draft = content("test-a");
  draft.spec.name.en = "Private";
  const row = await catalog.save("admin", { slug: "test-a", revision: 1, content: draft });
  assert.equal(JSON.stringify(await catalog.publicData()).includes("Private"), false);
  await assert.rejects(() => catalog.change("admin", { action: "publish", items: [row] }));
  await catalog.change("admin", { action: "discard", items: [row] });
  await assert.rejects(() => catalog.change("admin", { action: "hide", items: [row] }));
  await catalog.change("admin", { action: "delete", items: [await catalog.get("test-a")] });
  assert.equal(liveSlugs.has("test-a"), false);
  assert.deepEqual((await catalog.featured()).order, ["test-b"]);
  await catalog.change("admin", { action: "restore", items: [await catalog.get("test-a")] });
  assert.equal((await catalog.get("test-a")).status, "hidden");
});
