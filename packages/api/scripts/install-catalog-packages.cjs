// Run with the API stopped, after backing up both SQLite and the package directory.
// Deliberately separate from catalog initialization: never recreate a user catalog.
const { readFileSync, mkdirSync, writeFileSync } = require("node:fs");
const path = require("node:path");
const { createHash, randomUUID } = require("node:crypto");
const { parseArgs } = require("node:util");
const { PrismaClient } = require("@prisma/client");
const { configureDatabase } = require("./database-cli.cjs");
const { readArchive, validateSize } = require("../dist/catalog/archive");
const { validatePackageContent } = require("../dist/catalog/schema");

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
async function install(db, input, dir, apply = false) {
  const index = JSON.parse(readFileSync(path.resolve(input, "index.json"), "utf8"));
  const rows = await db.catalogItem.findMany();
  const map = new Map(rows.map((r) => [r.slug, r]));
  const live = new Set(rows.filter((r) => r.status === "live").map((r) => r.slug));
  const unique = new Set(),
    changes = [],
    skipped = [];
  if (!Array.isArray(index) || !index.length || !(await db.catalogLayout.findUnique({ where: { id: 1 } })))
    throw Error("Expected a seeded catalog and nonempty package manifest");
  for (const { slug, number, digest } of index) {
    const row = map.get(slug);
    if (
      unique.has(slug) ||
      !row?.builtin ||
      row.status === "retired" ||
      row.number !== number ||
      !/^[0-9a-f]{64}$/.test(digest)
    )
      throw Error("Archive ID mismatch: " + slug);
    unique.add(slug);
    if (row.custom || row.status !== "live" || row.draft || !row.published) {
      skipped.push(slug);
      continue;
    }
    const bytes = readFileSync(path.resolve(input, digest + ".json"));
    if (sha(bytes) !== digest) throw Error("Artifact checksum mismatch: " + slug);
    const { zip, js, css } = JSON.parse(bytes);
    if (typeof js !== "string" || typeof css !== "string") throw Error("Missing compiled files: " + slug);
    validateSize(js, css);
    const { manifest } = readArchive(Buffer.from(zip, "base64"));
    if (manifest.slug !== slug || manifest.version !== "1.0.0") throw Error("Wrong artifact: " + slug);
    const data = validatePackageContent(
      { ...manifest.content, packageId: "check" },
      slug,
      live,
      row.published,
    );
    data.spec.sourcePath = manifest.source;
    const old = JSON.parse(row.published);
    // A seed written by another site version must be reviewed, never overwritten silently.
    const withoutPath = (spec) => ({ ...spec, sourcePath: "" });
    const { instructions, promptData, ...payload } = manifest.content;
    if (
      !require("node:util").isDeepStrictEqual(
        { ...old, spec: withoutPath(old.spec) },
        { ...payload, spec: withoutPath(payload.spec) },
      )
    )
      throw Error("Stored content differs from package: " + slug);
    if (JSON.stringify(data).length > 179950) throw Error("Content too large: " + slug);
    changes.push({ row, digest, data, bytes });
  }
  const summary = { total: index.length, eligible: changes.length, skipped, applied: 0 };
  if (!apply || !changes.length) return summary;
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  for (const { digest, bytes } of changes) {
    const target = path.resolve(dir, digest + ".json");
    try {
      writeFileSync(target, bytes, { flag: "wx", mode: 0o600 });
    } catch (e) {
      if (e.code !== "EEXIST" || sha(readFileSync(target)) !== digest) throw e;
    }
  }
  const actor = "catalog-migration",
    batch = randomUUID();
  await db.$transaction(
    async (tx) => {
      for (const { row, digest, data } of changes) {
        const { slug, revision } = row;
        const pkg = await tx.catalogPackage.create({
          data: { actor, slug, digest, origin: "official", runtimeVersion: "legacy-1" },
        });
        const published = JSON.stringify({ ...data, packageId: pkg.id });
        const changed = await tx.catalogItem.updateMany({
          where: { slug, revision, status: "live", custom: false, draft: null },
          data: { custom: true, published, revision: { increment: 1 } },
        });
        if (changed.count !== 1) throw Error("Concurrent edit: " + slug);
        await tx.catalogEvent.create({
          data: { slug, actor, batch, action: "original", payload: row.published },
        });
        await tx.catalogEvent.create({ data: { slug, actor, batch, action: "publish", payload: published } });
      }
    },
    { timeout: 120000 },
  );
  return { ...summary, applied: changes.length, batch };
}
async function main() {
  const {
    values: { db, input, dir, apply },
  } = parseArgs({
    options: {
      db: { type: "string" },
      input: { type: "string" },
      dir: { type: "string" },
      apply: { type: "boolean" },
    },
  });
  if (!db || !dir || !input)
    throw Error(
      "Usage: node scripts/install-catalog-packages.cjs --db FILE --dir CATALOG_DIR --input STAGING [--apply]",
    );
  const file = configureDatabase(db);
  const prisma = new PrismaClient();
  try {
    console.log(
      JSON.stringify(
        { file, dir: path.resolve(dir), ...(await install(prisma, input, dir, apply)) },
        null,
        2,
      ),
    );
  } finally {
    await prisma.$disconnect();
  }
}
if (require.main === module)
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { install };
