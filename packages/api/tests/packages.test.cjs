const test = require("node:test");
const assert = require("node:assert/strict");
const {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} = require("node:fs");
const { createHash } = require("node:crypto");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { PrismaClient } = require("@prisma/client");
const { strToU8, zipSync } = require("fflate");
const { readArchive } = require("../dist/catalog/archive");
const { CatalogService, whitelistOfficialDraft } = require("../dist/catalog/catalog.service");
const { PublicCatalogController } = require("../dist/catalog/catalog.controller");
const {
  publicAssetPath,
  verifyPublicAssets,
  writeImmutablePublic,
} = require("../dist/catalog/package-assets");
const { liveSlugs } = require("../dist/copies/catalog");

const sha = (data) => createHash("sha256").update(data).digest("hex");
const both = { zh: "测试", en: "Test" };
const stack = {
  label: "test",
  context: both,
  files: ["x.ts"],
  deps: [],
  depsNote: both,
  notes: { zh: [], en: [] },
};
function content(slug, packageId = null) {
  return {
    spec: {
      name: both,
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
      tags: ["test", "demo", "sample"],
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
      related: ["test-a", "test-b", "accordion"]
        .filter((related) => related !== slug)
        .slice(0, 2)
        .map((related) => ({ slug: related, reason: both })),
    },
    search: ["test"],
    presets: [
      { id: "short", label: both, params: { a: 0 } },
      { id: "long", label: both, params: { a: 2 } },
    ],
    seo: { zh: { title: "中", description: "中" }, en: { title: "Test", description: "test" } },
    templates: { "en.auto.full": "{{name}}" },
    packageId,
    ...(packageId
      ? { instructions: { geometry: both, behavior: [both], avoid: both } }
      : {}),
  };
}
function archive(slug, options = {}) {
  const manifest = {
    formatVersion: 2,
    slug,
    runtime: "react",
    version: "1.0.0",
    entry: "Demo.tsx",
    source: "Component.tsx",
    ...(options.runtimeVersion ? { runtimeVersion: options.runtimeVersion } : {}),
  };
  return zipSync({
    "manifest.json": strToU8(JSON.stringify(manifest)),
    "Demo.tsx": strToU8("export default function Demo(){return null}"),
    "Component.tsx": strToU8("export default function Demo(){return null}"),
    LICENSE: strToU8("MIT test license"),
  });
}
async function applySql(db, file) {
  const sql = readFileSync(join(__dirname, "../prisma/changes", file), "utf8");
  for (const part of sql.split(";")) if (part.trim()) await db.$executeRawUnsafe(part);
}
async function database(t) {
  const root = mkdtempSync(join(tmpdir(), "fc-packages-"));
  const db = new PrismaClient({ datasourceUrl: "file:" + join(root, "test.db") });
  t.after(async () => {
    await db.$disconnect();
    rmSync(root, { recursive: true, force: true });
  });
  return { root, db };
}

test("origin migration keeps existing rows and can be rolled back", async (t) => {
  const { root, db } = await database(t);
  await applySql(db, "20270101_catalog.sql");
  await db.$executeRawUnsafe(
    `INSERT INTO "CatalogItem" ("slug","builtin","status","published","updatedAt")
     VALUES ('official-old',1,'live','{}',CURRENT_TIMESTAMP),
            ('user-old',0,'live','{}',CURRENT_TIMESTAMP)`,
  );
  await db.$executeRawUnsafe(
    `INSERT INTO "CatalogPackage" ("id","slug","digest","actor")
     VALUES ('migrated','official-old','${"1".repeat(64)}','catalog-migration'),
            ('uploaded','user-old','${"2".repeat(64)}','admin')`,
  );
  await applySql(db, "20270102_effect_origin.sql");
  const items = await db.catalogItem.findMany({ orderBy: { slug: "asc" } });
  assert.deepEqual(items.map((row) => [row.slug, row.origin]), [
    ["official-old", "official"],
    ["user-old", "user"],
  ]);
  const packages = await db.catalogPackage.findMany({ orderBy: { id: "asc" } });
  assert.deepEqual(packages.map((row) => [row.id, row.origin, row.runtimeVersion]), [
    ["migrated", "official", "legacy-1"],
    ["uploaded", "user", "legacy-1"],
  ]);
  await applySql(db, "20270102_effect_origin.rollback.sql");
  const columns = await db.$queryRawUnsafe(`PRAGMA table_info("CatalogPackage")`);
  assert.equal(columns.some((column) => column.name === "origin"), false);
  assert.equal(columns.some((column) => column.name === "jsDigest"), false);
  assert.equal(await db.catalogPackage.count(), 2);
  assert.equal(await db.catalogItem.count(), 2);
  assert.equal(existsSync(join(root, "test.db")), true);
});

test("V1/V2 archives default to the legacy runtime and new packages pin a runtime", () => {
  const v1 = zipSync({
    "manifest.json": strToU8('{"slug":"old-v1"}'),
    "Demo.tsx": strToU8("x"),
    "Component.tsx": strToU8("x"),
    LICENSE: strToU8("license"),
  });
  assert.equal(readArchive(v1).manifest.runtimeVersion, "legacy-1");
  const oldV2 = readArchive(archive("old-v2")).manifest;
  assert.equal(oldV2.formatVersion, 2);
  assert.equal(oldV2.runtimeVersion, "legacy-1");
  const pinned = readArchive(
    archive("new-v2", { runtimeVersion: "react19.3.1-motion14.6.0-1" }),
  ).manifest;
  assert.equal(pinned.runtimeVersion, "react19.3.1-motion14.6.0-1");
  assert.throws(() =>
    readArchive(zipSync({
      "manifest.json": strToU8(JSON.stringify({
        formatVersion: 2,
        slug: "bad-runtime",
        runtime: "react",
        version: "1.0.0",
        runtimeVersion: "React 19",
        entry: "Demo.tsx",
        source: "Component.tsx",
      })),
      "Demo.tsx": strToU8("x"),
      "Component.tsx": strToU8("x"),
      LICENSE: strToU8("license"),
    })),
  );
});

test("uploads stay user code, official replacement uses iframe source and restores direct source", async (t) => {
  const { root, db } = await database(t);
  const storage = join(root, "catalog");
  const publicDir = join(root, "public");
  const previous = {
    CATALOG_DIR: process.env.CATALOG_DIR,
    CATALOG_PUBLIC_DIR: process.env.CATALOG_PUBLIC_DIR,
  };
  process.env.CATALOG_DIR = storage;
  process.env.CATALOG_PUBLIC_DIR = publicDir;
  const beforeSlugs = [...liveSlugs];
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    liveSlugs.clear();
    beforeSlugs.forEach((slug) => liveSlugs.add(slug));
  });
  await applySql(db, "20270101_catalog.sql");
  await applySql(db, "20270102_effect_origin.sql");
  const catalog = new CatalogService(db);
  await db.catalogLayout.create({ data: { id: 1, featured: "[]" } });
  const draft = content("test-a");
  const created = await catalog.save("admin", { slug: "test-a", revision: 0, content: draft });
  assert.equal(created.origin, "user");
  await assert.rejects(
    () => catalog.upload("admin", "accordion", {
      zip: Buffer.from(archive("accordion")).toString("base64"),
      js: "console.log('reserved')",
      css: "",
    }),
    /RESERVED_SLUG/,
  );
  await db.catalogItem.createMany({
    data: ["test-b", "accordion"].map((slug) => ({
      slug,
      builtin: true,
      origin: "official",
      status: "live",
      published: JSON.stringify(content(slug)),
    })),
  });
  await catalog.sync();

  const legacy = await catalog.upload("admin", "test-a", {
    zip: Buffer.from(archive("test-a")).toString("base64"),
    js: "console.log('legacy')",
    css: ".legacy{}",
    origin: "official",
    runtimeVersion: "forged",
  });
  const legacyRow = await db.catalogPackage.findUnique({ where: { id: legacy.id } });
  assert.equal(legacyRow.origin, "user");
  assert.equal(legacyRow.runtimeVersion, "legacy-1");
  assert.equal(legacyRow.coverStatus, "ready");
  assert.equal(await verifyPublicAssets(legacyRow.jsDigest, legacyRow.cssDigest), true);
  const publicJs = join(publicDir, legacyRow.jsDigest + ".js");
  assert.equal(sha(readFileSync(publicJs)), legacyRow.jsDigest);

  let row = await catalog.get("test-a");
  const firstUserSave = await catalog.save("admin", {
    slug: "test-a",
    revision: row.revision,
    content: content("test-a", legacy.id),
  });
  await catalog.change("admin", { action: "publish", items: [firstUserSave] });
  row = await catalog.get("test-a");
  const userDraft = structuredClone(content("test-a", legacy.id));
  userDraft.spec.codeSource = "official";
  userDraft.runtimeVersion = "forged";
  const savedUser = await catalog.save("admin", {
    slug: "test-a",
    revision: row.revision,
    content: userDraft,
    origin: "official",
  });
  await catalog.change("admin", { action: "publish", items: [savedUser] });
  row = await catalog.get("test-a");
  assert.equal(row.origin, "user");
  assert.equal(row.codeSource, "user");
  assert.equal(row.published.runtimeVersion, "legacy-1");
  let snapshot = await catalog.publicData();
  const userPublic = snapshot.items.find((item) => item.slug === "test-a");
  assert.equal(userPublic.codeSource, "user");
  assert.equal(userPublic.runtimeVersion, "legacy-1");
  assert.equal(userPublic.jsDigest, legacyRow.jsDigest);

  const uploaded = await catalog.upload("admin", "accordion", {
    zip: Buffer.from(archive("accordion", { runtimeVersion: "react19.3.1-motion14.6.0-1" })).toString("base64"),
    js: "console.log('accordion')",
    css: ".accordion{}",
  });
  const replacement = structuredClone(content("accordion", uploaded.id));
  const savedOfficial = await catalog.save("admin", {
    slug: "accordion",
    revision: 1,
    content: replacement,
  });
  assert.equal(savedOfficial.origin, "official");
  assert.equal(savedOfficial.codeSource, "official");
  await catalog.change("admin", { action: "publish", items: [savedOfficial] });
  row = await catalog.get("accordion");
  assert.equal(row.origin, "official");
  assert.equal(row.codeSource, "user");
  assert.equal(row.published.runtimeVersion, "react19.3.1-motion14.6.0-1");
  snapshot = await catalog.publicData();
  let accordion = snapshot.items.find((item) => item.slug === "accordion");
  assert.equal(accordion.codeSource, "user");
  assert.equal(accordion.runtimeVersion, "react19.3.1-motion14.6.0-1");
  assert.equal(snapshot.items.find((item) => item.slug === "test-a").codeSource, "user");
  const firstEtag = (await catalog.publicResponse()).etag;

  const original = await db.catalogEvent.findFirst({
    where: { slug: "accordion", action: "original" },
  });
  assert.ok(original);
  await catalog.change("admin", {
    action: "rollback",
    items: [{ slug: "accordion", revision: row.revision }],
    version: original.id,
  });
  const rolledBack = await catalog.get("accordion");
  assert.equal(rolledBack.published.packageId, uploaded.id);
  assert.equal(rolledBack.content.packageId, null);
  await catalog.change("admin", { action: "publish", items: [rolledBack] });
  const restored = await catalog.get("accordion");
  assert.equal(restored.origin, "official");
  assert.equal(restored.codeSource, "official");
  snapshot = await catalog.publicData();
  accordion = snapshot.items.find((item) => item.slug === "accordion");
  assert.equal(accordion.codeSource, "official");
  assert.equal(accordion.jsDigest, null);
  assert.notEqual((await catalog.publicResponse()).etag, firstEtag);
});

test("static package endpoint proves bytes before serving immutable headers", async (t) => {
  const { root } = await database(t);
  const previous = {
    CATALOG_DIR: process.env.CATALOG_DIR,
    CATALOG_PUBLIC_DIR: process.env.CATALOG_PUBLIC_DIR,
  };
  process.env.CATALOG_DIR = join(root, "catalog");
  process.env.CATALOG_PUBLIC_DIR = join(root, "public");
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const rootDir = process.env.CATALOG_PUBLIC_DIR;
  const js = await writeImmutablePublic(rootDir, "js", "console.log(1)");
  const css = await writeImmutablePublic(rootDir, "css", ".x{}");
  assert.equal(await verifyPublicAssets(js.digest, css.digest), true);
  assert.equal(await publicAssetPath("../secret.js"), null);
  assert.equal(await publicAssetPath(js.digest + "..js"), null);

  // A pre-existing collision must be detected instead of silently trusted.
  writeFileSync(join(rootDir, js.digest + ".js"), "console.log(2)");
  await assert.rejects(
    () => writeImmutablePublic(rootDir, "js", "console.log(1)"),
    /PUBLIC_ASSET_DIGEST_MISMATCH/,
  );
  assert.equal(await verifyPublicAssets(js.digest, css.digest), false);
  rmSync(join(rootDir, js.digest + ".js"));
  await writeImmutablePublic(rootDir, "js", "console.log(1)");

  // Symlinks may require extra privileges on Windows; when creation is denied
  // the platform cannot create that attack fixture, not a product failure.
  try {
    symlinkSync(join(root, "outside.js"), join(rootDir, css.digest + ".css"));
    assert.equal(await publicAssetPath(css.digest + ".css"), null);
    assert.equal(await verifyPublicAssets(js.digest, css.digest), false);
    rmSync(join(rootDir, css.digest + ".css"));
    await writeImmutablePublic(rootDir, "css", ".x{}");
  } catch (error) {
    if (!["EPERM", "EACCES", "EEXIST"].includes(error.code)) throw error;
  }
  const controller = new PublicCatalogController({});
  const response = {
    headers: {},
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    type(value) { this.contentType = value; return this; },
    sendFile(file, options) { this.file = file; this.options = options; return this; },
  };
  await controller.asset(js.digest + ".js", response);
  assert.equal(response.headers["cache-control"], "public, max-age=31536000, immutable");
  assert.equal(response.headers["x-content-type-options"], "nosniff");
  assert.equal(response.headers["access-control-allow-origin"], "*");
  assert.equal(response.headers["cross-origin-resource-policy"], "cross-origin");
  assert.match(response.contentType, /^text\/javascript/);
  assert.equal(response.file, join(rootDir, js.digest + ".js"));
  // A disposable verification root may itself start with a dot; the validated
  // absolute content-addressed file path must still be served.
  assert.equal(response.options.dotfiles, "allow");
  await assert.rejects(() => controller.asset("../x.js", response), /Not Found/);
});

test("catalog mutations send a protected revalidation notification", async (t) => {
  const previous = {
    WEB_REVALIDATE_URL: process.env.WEB_REVALIDATE_URL,
    REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
  };
  const originalFetch = global.fetch;
  const calls = [];
  process.env.WEB_REVALIDATE_URL = "http://127.0.0.1:9/revalidate";
  process.env.REVALIDATE_SECRET = "unit-test-secret";
  global.fetch = async (...args) => {
    calls.push(args);
    return new Response("{}", { status: 200 });
  };
  t.after(() => {
    global.fetch = originalFetch;
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  new CatalogService({}).invalidate();
  assert.equal(calls.length, 1);
  const [url, init] = calls[0];
  assert.equal(url, "http://127.0.0.1:9/revalidate");
  assert.equal(init.method, "POST");
  assert.equal(init.headers.authorization, "Bearer unit-test-secret");
  assert.deepEqual(JSON.parse(init.body), { tags: ["catalog"] });
});

test("official whitelist keeps code and parameter structure out of copy edits", () => {
  const previous = content("accordion");
  previous.promptData = { grids: [], flags: [] };
  const incoming = structuredClone(previous);
  incoming.spec.name = { zh: "新名字", en: "New name" };
  incoming.spec.templates = { "en.auto.full": "changed" };
  incoming.templates = { "en.auto.full": "{{name}}" };
  incoming.spec.params[0].max = 99;
  incoming.spec.sourcePath = "evil.ts";
  incoming.spec.stacks.react.context = { zh: "篡改", en: "Changed" };
  incoming.presets[0].params = { a: 2 };
  incoming.packageId = "notallowed";
  incoming.spec.runtimeVersion = "react99";
  const next = whitelistOfficialDraft(previous, incoming, false);
  assert.equal(next.spec.name.en, "New name");
  assert.equal(next.templates["en.auto.full"], "{{name}}");
  assert.equal(next.spec.params[0].max, 2);
  assert.equal(next.spec.sourcePath, "Component.tsx");
  assert.equal(next.packageId, null);
  assert.equal(next.runtimeVersion, undefined);
  assert.deepEqual(next.presets, previous.presets);
});
