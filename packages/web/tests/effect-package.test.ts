import test from "node:test";
import assert from "node:assert/strict";
import { zipSync, strToU8 } from "fflate";
import { build } from "esbuild";
import { readArchive } from "../../api/src/catalog/archive";
import { starterFiles, example } from "../components/admin/catalog/example";
import { buildOptions, outputs } from "../lib/package-build";
import { editableBytes } from "../lib/catalog-package";
import { frameDocument } from "../lib/package-frame";

test("v1 archives and new React or DOM templates share one compiler", async () => {
  for (const runtime of ["react", "dom", "legacy"] as const) {
    const files = starterFiles("probe", runtime === "dom" ? "dom" : "react");
    if (runtime === "legacy") files["manifest.json"] = strToU8('{"slug":"probe"}');
    const { entries, manifest } = readArchive(zipSync(files));
    assert.equal(manifest.runtime, runtime === "dom" ? "dom" : "react");
    assert.equal(manifest.formatVersion, runtime === "legacy" ? 1 : 2);
    const result = outputs((await build(buildOptions(entries, manifest))).outputFiles);
    assert.match(result.css, /\.track/);
    assert.match(result.js, /Effect/);
  }
});

test("v2 imports nested utilities, bundled dependencies, shader text and JSON offline", async () => {
  const files = starterFiles("probe", "dom");
  const manifest = {
    formatVersion: 2,
    slug: "probe",
    version: "1.2.0",
    runtime: "dom",
    entry: "src/main.ts",
    source: "src/mesh.ts",
    imports: { lib: "vendor/lib.js" },
    content: "content.json",
  };
  files["manifest.json"] = strToU8(JSON.stringify(manifest));
  files["vendor/lib.js"] = strToU8("export const a=1;");
  files["src/mesh.ts"] = strToU8("export const b=2;");
  files["src/config.json"] = strToU8('{"color":"cyan"}');
  files["assets/shape.frag"] = strToU8("shaderText");
  files["src/main.ts"] = strToU8(
    'import {a} from "lib";import {b} from "./mesh";import config from "./config.json";import shader from "../assets/shape.frag";export default root=>{root.textContent=shader+config.color+(a+b)}',
  );
  const zip = zipSync(files);
  const data = readArchive(zip);
  const { js } = outputs((await build(buildOptions(data.entries, data.manifest))).outputFiles);
  assert.match(js, /shaderText/);
  assert.match(js, /cyan/);
  const changed = example("probe");
  changed.packageId = "serverid";
  changed.templates["en.all.all"] = "override";
  const next = readArchive(editableBytes(zip, changed));
  assert.deepEqual(next.info, data.info);
  assert.deepEqual(next.manifest.content, { ...changed, packageId: null });
  assert.equal(next.info.source, "src/mesh.ts");
  for (const patch of [
    { formatVersion: 8 },
    { runtime: "unknown" },
    { version: "latest" },
    { entry: "../escape.js" },
    { source: "missing.ts" },
    { imports: { react: "src/main.ts" } },
    { content: "absent.json" },
  ]) {
    const invalid = zipSync({
      ...files,
      "manifest.json": strToU8(JSON.stringify({ ...manifest, ...patch })),
    });
    assert.throws(() => readArchive(invalid));
  }
  for (const use of ["three", "../../bad", "https://example.org/s.js"]) {
    const input = {
      ...data.entries,
      "src/main.ts": strToU8('import "' + use + '"; export default () => {}'),
    };
    await assert.rejects(() => build(buildOptions(input, data.manifest)));
  }
  const html = frameDocument("", { js: 'console.log("</script><img>")', css: "/* </style> */" });
  assert.match(html, /default-src 'none'/);
  assert.equal(html.includes("</script><img>"), false);
});
