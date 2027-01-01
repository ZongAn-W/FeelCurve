import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { createHash } from "node:crypto";
import { build } from "esbuild";
import { readArchive, MAX_ZIP } from "../../api/src/catalog/archive";
import { validatePackageContent } from "../../api/src/catalog/schema";
import { buildOptions, outputs } from "../lib/package-build";

// Compile outside production. No package JavaScript runs in this process.
async function main() {
  const {
    values: { input, out },
  } = parseArgs({ options: { input: { type: "string" }, out: { type: "string" } } });
  if (!input || !out || existsSync(out))
    throw Error("Provide --input <pack root> and --out <new staging directory>");
  const index = JSON.parse(readFileSync(path.join(input, "migration-index.json"), "utf8")) as {
    number: number;
    slug: string;
  }[];
  const live = new Set(index.map((r) => r.slug));
  if (!live.size || live.size !== index.length || new Set(index.map((r) => r.number)).size !== index.length)
    throw Error("Invalid migration index");
  const ready = [];
  mkdirSync(out, { recursive: true });
  for (const { slug, number } of index) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !Number.isInteger(number)) throw Error("Invalid ID");
    const bytes = readFileSync(path.join(input, slug, "out", slug + "-1.0.0.zip"));
    if (bytes.length > MAX_ZIP) throw Error("Archive too large: " + slug);
    const { manifest, entries } = readArchive(bytes);
    if (manifest.slug !== slug || manifest.version !== "1.0.0") throw Error("Unexpected package " + slug);
    validatePackageContent({ ...(manifest.content as object), packageId: "check" }, slug, live);
    const compiled = outputs((await build(buildOptions(entries, manifest))).outputFiles);
    const data = JSON.stringify({ zip: bytes.toString("base64"), ...compiled });
    const digest = createHash("sha256").update(data).digest("hex");
    writeFileSync(path.join(out, digest + ".json"), data, { flag: "wx" });
    ready.push({ number, slug, digest });
  }
  writeFileSync(path.join(out, "index.json"), JSON.stringify(ready, null, 2), { flag: "wx" });
  console.log("Prepared", ready.length, "packages");
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
