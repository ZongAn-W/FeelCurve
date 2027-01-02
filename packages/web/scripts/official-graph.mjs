import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * The generated official graph is a build input, not a build output. This
 * fingerprint makes a stale graph fail before Next.js starts compiling it.
 */
export async function officialGraphFingerprint(snapshotDigest, web) {
  const inputs = [
    "content/effects/registry.ts",
    "scripts/generate-official-loaders.mjs",
    "scripts/official-graph.mjs",
    "scripts/official-css.mjs",
  ];
  const hash = createHash("sha256").update(snapshotDigest);
  for (const input of inputs) {
    hash.update("\0" + input + "\0");
    const source = await readFile(join(web, input), "utf8");
    hash.update(source.replaceAll("\r\n", "\n"));
  }
  return hash.digest("hex");
}
