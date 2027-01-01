import { readFileSync, existsSync, lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { zipSync, strToU8 } from "fflate";
import { asset, script, runtimeModules, validFile, MAX_UNPACKED } from "../../api/src/catalog/archive";
const encoding = "utf8";
function collect(root: string) {
  const files: Record<string, Uint8Array> = Object.create(null);
  let total = 0;
  function include(name: string) {
    if (
      !validFile(name) ||
      name.split("/").some((s) => ["package.json", "package-lock.json", "tsconfig.json"].includes(s))
    )
      throw Error("Invalid package file: " + name);
    if (Object.hasOwn(files, name)) return;
    let path = root;
    for (const part of name.split("/")) {
      path = join(path, part);
      if (lstatSync(path).isSymbolicLink()) throw Error("Links are not supported: " + name);
    }
    const stat = lstatSync(path);
    if (!stat.isFile() || stat.nlink !== 1 || (total += stat.size) > MAX_UNPACKED)
      throw Error("Invalid or oversized file: " + name);
    files[name] = readFileSync(path);
  }
  include("manifest.json");
  include("LICENSE");
  const manifest = JSON.parse(
    Buffer.from(files["manifest.json"])
      .toString(encoding)
      .replace(/^\uFEFF/, ""),
  );
  const v2 = manifest.formatVersion === 2;
  for (const f of v2 ? [manifest.entry, manifest.source ?? manifest.entry] : ["Component.tsx", "Demo.tsx"]) {
    if (typeof f !== "string") throw Error("Invalid entry or source");
    include(f);
  }
  if (typeof manifest.content === "string") include(manifest.content);
  for (const f of ["styles.css", "feelcurve.d.ts"]) if (existsSync(join(root, f))) include(f);
  function walk(dir: string) {
    if (lstatSync(join(root, dir)).isSymbolicLink() || !validFile(dir)) throw Error("Invalid folder: " + dir);
    for (const item of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (item.name.startsWith(".") || item.name === "node_modules") continue;
      const n = dir + "/" + item.name;
      if (item.isSymbolicLink()) throw Error("Links are not supported: " + n);
      if (item.isDirectory()) walk(n);
      else if (script.test(n) || asset.test(n)) include(n);
    }
  }
  for (const dir of ["src", "assets", "vendor"]) if (existsSync(join(root, dir))) walk(dir);
  if (manifest.files !== undefined && !Array.isArray(manifest.files)) throw Error("Expected a files array");
  for (const f of manifest.files ?? []) include(f);
  return { manifest, files };
}

export async function archive(root: string) {
  const { manifest, files } = collect(root);
  // Only resolve explicit dependencies already installed by the author. Never run install scripts.
  for (const [name, target] of Object.entries(manifest.imports ?? {})) {
    if (typeof target !== "string") throw Error("Invalid import: " + name);
    if (!target.startsWith("npm:")) {
      if (!Object.hasOwn(files, target))
        throw Error("Include local import in src, vendor or files: " + target);
      continue;
    }
    const pkg = target.slice(4);
    if (
      !/^(?:@[\w-]+\/)?[a-zA-Z0-9][\w.-]*(?:\/[\w.-]+)*$/.test(pkg) ||
      pkg.split("/").includes("..") ||
      runtimeModules.includes(pkg)
    )
      throw Error("Invalid dependency: " + pkg);
    const base = pkg.startsWith("@") ? pkg.split("/").slice(0, 2).join("/") : pkg.split("/")[0];
    if (!existsSync(join(root, "node_modules", base, "package.json")))
      throw Error("Install " + base + " locally in " + root);
    const result = await build({
      absWorkingDir: root,
      entryPoints: [pkg],
      write: false,
      bundle: true,
      format: "esm",
      platform: "browser",
      minify: true,
      external: runtimeModules,
      logLevel: "silent",
      legalComments: "inline",
      define: { "process.env.NODE_ENV": '"production"' },
    });
    if (result.outputFiles.length !== 1) throw Error("Bundle the library manually: " + pkg);
    const path = "vendor/" + pkg.replaceAll("/", "-").replace("@", "") + ".mjs";
    if (Object.hasOwn(files, path)) throw Error("Duplicate vendor path: " + path);
    files[path] = result.outputFiles[0].contents;
    manifest.imports[name] = path;
  }
  files["manifest.json"] = strToU8(JSON.stringify(manifest, null, 2));
  return zipSync(files, { level: 6 });
}
