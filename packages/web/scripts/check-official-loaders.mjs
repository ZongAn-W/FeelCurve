#!/usr/bin/env node
// Offline, deterministic check that committed loaders match the committed
// official snapshot and the generator that owns the reviewed module graph.
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { verifySnapshot } from "./official-snapshot.mjs";
import { officialGraphFingerprint } from "./official-graph.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "..");
const snapshot = await verifySnapshot();
const fingerprint = await officialGraphFingerprint(snapshot.digest, web);
const generated = await readFile(join(web, "content/effects/official-loaders.generated.ts"), "utf8");
const slugs = JSON.stringify(snapshot.packages.map((pkg) => pkg.slug).sort());
for (const expected of [
  `export const officialSnapshotDigest = ${JSON.stringify(snapshot.digest)};`,
  `export const officialGraphFingerprint = ${JSON.stringify(fingerprint)};`,
  `export const officialSnapshotSlugs: readonly string[] = ${slugs};`,
]) {
  if (!generated.includes(expected)) throw Error("OFFICIAL_LOADERS_STALE: run generate-official-loaders.mjs");
}
console.log(`Official graph verified: ${snapshot.packages.length} reviewed packages`);
