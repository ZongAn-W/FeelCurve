// The API can be deployed separately from Next. This initializer consumes a local trusted export only.
const { PrismaClient } = require("@prisma/client");
const { readFileSync, statSync } = require("node:fs");
const { join, resolve } = require("node:path");

function requireDatabaseFile(file) {
  if (!file || !statSync(file).isFile()) throw Error("Pass --db=<existing SQLite file>");
}

async function ensureCatalogSchema(tx) {
  // A database created with `prisma db push` already has the current
  // schema, while an older database may still need the incremental
  // columns. Apply each add-column statement only when it is missing so
  // initializing from either starting point is safe and repeatable.
  for (const name of ["20270101_catalog.sql", "20270102_effect_origin.sql"]) {
    const ddl = readFileSync(join(__dirname, "../prisma/changes", name), "utf8");
    for (const statement of ddl.split(";")) {
      const sql = statement
        .split(/\r?\n/)
        .filter((line) => !line.trimStart().startsWith("--"))
        .join("\n")
        .trim();
      if (!sql) continue;
      const add = /^ALTER TABLE "(\w+)" ADD COLUMN "(\w+)"/i.exec(sql);
      if (add) {
        const columns = await tx.$queryRawUnsafe(`PRAGMA table_info("${add[1]}")`);
        if (columns.some((column) => column.name === add[2])) continue;
      }
      await tx.$executeRawUnsafe(sql);
    }
  }
}

async function init(file, { items, history, featured }) {
  requireDatabaseFile(file);
  if (!Array.isArray(items) || !items.length || !Array.isArray(history) || !Array.isArray(featured))
    throw Error("Invalid catalog seed");
  const db = new PrismaClient({ datasourceUrl: "file:" + resolve(file) });
  try {
    await db.$transaction(
      async (tx) => {
        await ensureCatalogSchema(tx);
        if (await tx.catalogItem.count()) throw Error("Catalog already initialized. No data changed.");
        await tx.catalogItem.createMany({
          data: items.map((item) => ({ ...item, origin: item.builtin ? "official" : "user" })),
        });
        await tx.catalogLayout.create({ data: { id: 1, featured: JSON.stringify(featured) } });
        await tx.catalogEvent.createMany({ data: history });
      },
      { timeout: 30000 },
    );
    console.log(
      "Imported",
      items.filter((r) => r.status === "live").length,
      "live effects and",
      items.filter((r) => r.status === "retired").length,
      "archived records.",
    );
  } finally {
    await db.$disconnect();
  }
}

// Add only official entries that a reviewed seed newly publishes. Existing
// rows stay untouched, so operator edits, ratings, recommendations and
// versions survive later API deployments. Archive numbers come from the seed
// and must be free; the transaction never renumbers an existing entry.
async function syncOfficial(file, seed, slugs) {
  requireDatabaseFile(file);
  if (!seed || !Array.isArray(seed.items) || !seed.items.length) throw Error("Invalid catalog seed");
  const wanted = [...new Set((slugs || []).map((slug) => String(slug).trim()).filter(Boolean))];
  if (!wanted.length) throw Error("Pass --sync-official=<comma-separated official slugs>");
  const db = new PrismaClient({ datasourceUrl: "file:" + resolve(file) });
  let result = { added: [], skipped: [] };
  try {
    await db.$transaction(
      async (tx) => {
        await ensureCatalogSchema(tx);
        if (!(await tx.catalogLayout.findUnique({ where: { id: 1 } })))
          throw Error("Catalog is not initialized. Run the initial import first.");
        const added = [],
          skipped = [];
        for (const slug of wanted) {
          const item = seed.items.find((entry) => entry.slug === slug);
          if (!item || item.builtin !== true || item.status !== "live")
            throw Error("Not a live official seed item: " + slug);
          if (await tx.catalogItem.findUnique({ where: { slug } })) {
            skipped.push(slug);
            continue;
          }
          const number = Number(item.number);
          if (!Number.isInteger(number) || number <= 0)
            throw Error("Official seed item has no archive number: " + slug);
          const occupant = await tx.catalogItem.findUnique({ where: { number } });
          if (occupant)
            throw Error(`Archive number ${number} for ${slug} is already used by ${occupant.slug}`);
          await tx.catalogItem.create({
            data: {
              number,
              slug,
              builtin: true,
              origin: "official",
              status: "live",
              published: item.published ?? null,
              draft: item.draft ?? null,
              rating: item.rating ?? null,
              ratingRev: Number.isInteger(item.ratingRev) ? item.ratingRev : 0,
              reviewedAt: item.reviewedAt ? new Date(item.reviewedAt) : null,
              firstLive: item.firstLive ? new Date(item.firstLive) : null,
              custom: Boolean(item.custom),
            },
          });
          added.push(slug);
        }
        result = { added, skipped };
      },
      { timeout: 30000 },
    );
    console.log(
      "Synced official catalog:",
      result.added.length ? "added " + result.added.join(", ") : "nothing added",
      result.skipped.length ? "; already present " + result.skipped.join(", ") : "",
    );
    return result;
  } finally {
    await db.$disconnect();
  }
}

if (require.main === module) {
  const arg = (k) =>
    process.argv
      .find((v) => v.startsWith("--" + k + "="))
      ?.split("=")
      .slice(1)
      .join("=");
  if (!arg("seed")) throw Error("Pass --seed=<catalog.json> and --db=<file>");
  if (!arg("db")) throw Error("Pass --seed=<catalog.json> and --db=<file>");
  const seed = JSON.parse(readFileSync(arg("seed"), "utf8"));
  const sync = arg("sync-official");
  const run = sync === undefined
    ? init(arg("db"), seed)
    : syncOfficial(arg("db"), seed, sync.split(","));
  run.catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}
module.exports = { init, syncOfficial };
