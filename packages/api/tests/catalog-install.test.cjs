const test = require("node:test");
const assert = require("node:assert/strict");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { zipSync, strToU8 } = require("fflate");
const { PrismaClient } = require("@prisma/client");
const { install } = require("../scripts/install-catalog-packages.cjs");
const { CatalogService } = require("../dist/catalog/catalog.service");
test("migration validates the whole batch, preserves identity, ratings and drafts, and can be repeated", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "fc-install-"));
  const db = new PrismaClient({ datasourceUrl: "file:" + join(root, "test.db") });
  t.after(async () => {
    await db.$disconnect();
    rmSync(root, { recursive: true, force: true });
  });
  for (const name of ["20270101_catalog.sql", "20270102_effect_origin.sql"]) {
    const sql = readFileSync(join(__dirname, "../prisma/changes", name), "utf8");
    for (const s of sql.split(";")) if (s.trim()) await db.$executeRawUnsafe(s);
  }
  const service = new CatalogService(db);
  const old = await service.publicResponse();
  const dir = join(root, "artifacts"),
    slug = "sample",
    both = { zh: "样例", en: "Sample" };
  const stack = {
    label: "React",
    context: both,
    files: ["sample.tsx"],
    deps: [],
    depsNote: both,
    notes: { zh: [], en: [] },
  };
  const spec = {
    slug,
    status: "live",
    category: "layout",
    sourcePath: "Sample.tsx",
    tags: ["one", "two", "three"],
    name: both,
    tagline: both,
    description: both,
    verified: { status: "pending" },
    params: ["step", "speed"].map((key) => ({
      key,
      label: both,
      kind: "number",
      default: 2,
      min: 1,
      max: 3,
      step: 1,
      unit: "px",
    })),
    checklist: { zh: Array(7).fill("检查"), en: Array(7).fill("Check") },
    stacks: { react: stack, vanilla: stack, vue: stack, gsap: stack },
  };
  const content = {
    spec,
    packageId: null,
    templates: {},
    guide: {
      limit: both,
      param: "step",
      tip: both,
      scenarios: Array(5).fill(both),
      notes: [both, both],
      related: ["two", "three"].map((slug) => ({ slug, reason: both })),
    },
    presets: [
      { id: "low", label: both, params: { step: 1 } },
      { id: "high", label: both, params: { step: 3 } },
    ],
    seo: { zh: { title: "样例", description: "示例" }, en: { title: "Test", description: "Test" } },
    search: ["test"],
  };
  const published = JSON.stringify(content);
  await db.catalogLayout.create({ data: { id: 1, featured: JSON.stringify([slug]) } });
  await db.catalogItem.create({
    data: {
      slug,
      number: 1,
      builtin: true,
      status: "live",
      published,
      rating: '{"scores":[5,5,5,5,5,5]}',
      ratingRev: 3,
    },
  });
  for (const name of ["two", "three"])
    await db.catalogItem.create({
      data: { slug: name, builtin: true, status: "live", published, draft: published },
    });
  const zip = Buffer.from(
    zipSync({
      "manifest.json": strToU8(
        JSON.stringify({
          slug,
          formatVersion: 2,
          runtime: "react",
          version: "1.0.0",
          entry: "Demo.tsx",
          content: { ...content, instructions: { geometry: both, behavior: [both], avoid: both } },
        }),
      ),
      LICENSE: strToU8("example"),
      "Demo.tsx": strToU8("export default ()=>null"),
    }),
  ).toString("base64");
  const body = JSON.stringify({ zip, js: "const Effect={}", css: "" });
  const digest = createHash("sha256").update(body).digest("hex");
  writeFileSync(join(root, digest + ".json"), body);
  const index = [
    { slug, number: 1, digest },
    { slug: "two", number: 2, digest },
  ];
  writeFileSync(join(root, "index.json"), JSON.stringify([...index, { slug: "unknown", number: 9, digest }]));
  await assert.rejects(() => install(db, root, dir, true), /mismatch/);
  assert.equal(await db.catalogPackage.count(), 0);
  writeFileSync(join(root, "index.json"), JSON.stringify(index));
  assert.equal((await install(db, root, dir)).applied, 0);
  assert.equal(existsSync(dir), false);
  const applied = await install(db, root, dir, true);
  assert.equal(applied.applied, 1);
  assert.deepEqual(applied.skipped, ["two"]);
  assert.equal((await install(db, root, dir, true)).applied, 0);
  const row = await db.catalogItem.findUnique({ where: { slug } });
  assert.equal(row.number, 1);
  assert.equal(row.ratingRev, 3);
  assert.equal(row.rating, '{"scores":[5,5,5,5,5,5]}');
  assert.ok(JSON.parse(row.published).packageId);
  assert.equal((await db.catalogItem.findUnique({ where: { slug: "two" } })).draft, published);
  assert.equal((await db.catalogEvent.findFirst({ where: { slug, action: "original" } })).payload, published);
  const current = new CatalogService(db);
  const after = await current.publicResponse();
  assert.notEqual(old.etag, after.etag);
  assert.equal((await current.publicResponse()).etag, after.etag);
  await current.change("admin", { items: [{ slug, revision: row.revision }], action: "hide" });
  assert.notEqual((await current.publicResponse()).etag, after.etag);
});
