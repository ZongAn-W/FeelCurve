// The API can be deployed separately from Next. This initializer consumes a local trusted export only.
const { PrismaClient } = require("@prisma/client");
const { readFileSync, statSync } = require("node:fs");
const { join, resolve } = require("node:path");
async function init(file, { items, history, featured }) {
  if (!file || !statSync(file).isFile()) throw Error("Pass --db=<existing SQLite file>");
  if (!Array.isArray(items) || !items.length || !Array.isArray(history) || !Array.isArray(featured))
    throw Error("Invalid catalog seed");
  const db = new PrismaClient({ datasourceUrl: "file:" + resolve(file) });
  try {
    await db.$transaction(
      async (tx) => {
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
if (require.main === module) {
  const arg = (k) =>
    process.argv
      .find((v) => v.startsWith("--" + k + "="))
      ?.split("=")
      .slice(1)
      .join("=");
  if (!arg("seed")) throw Error("Pass --seed=<catalog.json> and --db=<file>");
  init(arg("db"), JSON.parse(readFileSync(arg("seed"), "utf8"))).catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}
module.exports = { init };
