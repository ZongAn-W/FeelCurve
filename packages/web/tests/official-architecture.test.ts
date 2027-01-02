import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { scopeOfficialCss } from "../scripts/official-css.mjs";
import { officialGraphFingerprint } from "../scripts/official-graph.mjs";
import { createSnapshot, digestPackage, verifySnapshot } from "../scripts/official-snapshot.mjs";
import { supportedRuntimeVersions } from "../../api/src/catalog/archive";
import { demoRuntimes, currentDemoRuntime } from "../lib/demo-runtimes.generated";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const snapshotRoot = join(web, "official-snapshot");
const snapshot = JSON.parse(readFileSync(join(snapshotRoot, "snapshot.json"), "utf8"));

function git(cwd: string, ...args: string[]) {
  execFileSync("git", args, { cwd, stdio: "ignore" });
}

test("official snapshot generation is deterministic and detects changed or tampered sources", async () => {
  const work = mkdtempSync(join(tmpdir(), "feelcurve-official-"));
  const source = join(work, "effects");
  const pkg = join(source, "demo-orbit");
  mkdirSync(join(pkg, "src"), { recursive: true });
  writeFileSync(
    join(pkg, "manifest.json"),
    JSON.stringify({
      formatVersion: 2,
      slug: "demo-orbit",
      version: "1.0.0",
      runtime: "dom",
      entry: "src/main.ts",
      source: "src/main.ts",
      content: "content.json",
    }),
  );
  writeFileSync(join(pkg, "content.json"), JSON.stringify({ spec: { slug: "demo-orbit" } }));
  writeFileSync(join(pkg, "LICENSE"), "MIT\n");
  writeFileSync(join(pkg, "src", "main.ts"), "export function mount() {}\n");
  try {
    git(source, "init");
    git(source, "config", "user.email", "snapshot-test@example.invalid");
    git(source, "config", "user.name", "Snapshot Test");
    git(source, "add", ".");
    git(source, "commit", "-m", "initial");

    const first = await createSnapshot(source, join(work, "one"));
    const second = await createSnapshot(source, join(work, "two"));
    assert.deepEqual(second, first);
    assert.equal(first.source.commit.length, 40);
    assert.equal(first.packages.length, 1);
    assert.equal(first.packages[0].licenseDigest.length, 64);

    writeFileSync(join(pkg, "src", "main.ts"), "export function mount() { return 1; }\n");
    git(source, "add", ".");
    git(source, "commit", "-m", "change");
    const changed = await createSnapshot(source, join(work, "three"));
    assert.notEqual(changed.packages[0].digest, first.packages[0].digest);
    assert.notEqual(changed.digest, first.digest);

    writeFileSync(join(work, "one", "packages", "demo-orbit", "src", "main.ts"), "tampered\n");
    await assert.rejects(verifySnapshot(join(work, "one")), /Snapshot digest/);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test("official snapshot digests ignore text checkout line endings but keep binary bytes", async () => {
  const work = mkdtempSync(join(tmpdir(), "feelcurve-snapshot-eol-"));
  const lf = join(work, "lf");
  const crlf = join(work, "crlf");
  mkdirSync(lf);
  mkdirSync(crlf);
  const textLf = "export const label = \"hello\";\n";
  const textCrlf = textLf.replace("\n", "\r\n");
  writeFileSync(join(lf, "Demo.tsx"), textLf);
  writeFileSync(join(crlf, "Demo.tsx"), textCrlf);
  writeFileSync(join(lf, "content.json"), "{\n  \"slug\": \"demo\"\n}\n");
  writeFileSync(join(crlf, "content.json"), "{\r\n  \"slug\": \"demo\"\r\n}\r\n");
  try {
    assert.deepEqual(await digestPackage(crlf), await digestPackage(lf));
    writeFileSync(join(lf, "cover.bin"), Buffer.from([0x89, 0x50, 0x0a, 0xff]));
    writeFileSync(join(crlf, "cover.bin"), Buffer.from([0x89, 0x50, 0x0d, 0x0a, 0xff]));
    assert.notDeepEqual(await digestPackage(crlf), await digestPackage(lf));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test("official loader fingerprints survive checkout line endings and detect source changes", async () => {
  const work = mkdtempSync(join(tmpdir(), "feelcurve-loader-eol-"));
  try {
    for (const name of [
      "content/effects/registry.ts",
      "scripts/generate-official-loaders.mjs",
      "scripts/official-graph.mjs",
      "scripts/official-css.mjs",
    ]) {
      const source = readFileSync(join(web, name), "utf8").replaceAll("\r\n", "\n");
      for (const [folder, eol] of [["lf", "\n"], ["crlf", "\r\n"]]) {
        const target = join(work, folder, name);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, source.replaceAll("\n", eol));
      }
    }
    const fingerprint = (folder: string) => officialGraphFingerprint(snapshot.digest, join(work, folder));
    const expected = await fingerprint("lf");
    assert.equal(await fingerprint("crlf"), expected);
    writeFileSync(join(work, "crlf", "content/effects/registry.ts"), "export const effectModules = [];\r\n");
    assert.notEqual(await fingerprint("crlf"), expected);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});

test("the reviewed official graph keeps one dynamic import per slug", () => {
  const generated = readFileSync(
    join(web, "content", "effects", "official-loaders.generated.ts"),
    "utf8",
  );
  const imports = [
    ...generated.matchAll(
      /"([a-z0-9-]+)": async \(\) => \(await import\("([^"]+)"\)\)/g,
    ),
  ];
  assert.equal(imports.length, snapshot.packages.length);
  assert.equal(new Set(imports.map((entry) => entry[1])).size, snapshot.packages.length);
  assert.equal(new Set(imports.map((entry) => entry[2])).size, snapshot.packages.length);
  assert.deepEqual(
    new Set(imports.map((entry) => entry[1])),
    new Set(snapshot.packages.map((pkg: { slug: string }) => pkg.slug)),
  );
  for (const [, slug, target] of imports) {
    assert.ok(
      (target === `./${slug}` &&
        existsSync(join(web, "content", "effects", slug, "index.ts"))) ||
        (target === `./official/generated/${slug}/adapter` &&
          existsSync(join(web, "components", "effects", "official", slug))),
      `missing generated module for ${slug}`,
    );
  }
  assert.equal(
    generated
      .split(/\r?\n/)
      .filter((line) => /^\s*import\s+(?!type\b)/.test(line)).length,
    0,
  );
});

test("official CSS is scoped, keeps animations local and rejects global escape hatches", () => {
  const scoped = scopeOfficialCss(
    ".card, .card > span { width: 20vmin; animation: spin 1s linear infinite; }" +
      "@keyframes spin { to { transform: rotate(1turn); } }",
    "demo-orbit",
  );
  assert.match(scoped.css, /\[data-official-scope="demo-orbit"\] \.card/);
  assert.match(scoped.css, /\[data-official-scope="demo-orbit"\] \.card > span/);
  assert.match(scoped.css, /fc-demo-orbit-spin/);
  assert.match(scoped.css, /20cqmin/);
  assert.deepEqual(scoped.keyframes, ["fc-demo-orbit-spin"]);
  assert.throws(() => scopeOfficialCss("body { color: red; }", "demo-orbit"), /global selector/);
  assert.throws(() => scopeOfficialCss("@import url(x.css);", "demo-orbit"), /not allowed/);
  assert.throws(
    () => scopeOfficialCss(".card { background: url(https://example.com/a.png); }", "demo-orbit"),
    /external or escaping asset/,
  );
});

test("demo runtimes keep old and current versions addressable by immutable artifacts", () => {
  assert.deepEqual(Object.keys(demoRuntimes).sort(), [...supportedRuntimeVersions].sort());
  assert.ok(Object.hasOwn(demoRuntimes, currentDemoRuntime));
  const legacy = demoRuntimes["legacy-1"];
  assert.equal(legacy.url, "/demo-runtime/legacy-1/react.d227c749f2b44d50cb17.js");
  assert.equal(legacy.sha256, "d227c749f2b44d50cb17d00e8a5806ee01cbb8488e1afc0b95489b2f469fe17c");
  for (const [version, entry] of Object.entries(demoRuntimes)) {
    assert.ok(entry.url.startsWith(`/demo-runtime/${version}/`));
    const bytes = readFileSync(join(web, "public", entry.url));
    assert.equal(bytes.length, entry.bytes);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), entry.sha256);
  }
});
