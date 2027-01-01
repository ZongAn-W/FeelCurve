import {
  readFileSync,
  writeFileSync,
  existsSync,
  lstatSync,
  readdirSync,
  mkdirSync,
  realpathSync,
} from "node:fs";
import { basename, resolve, join, dirname } from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { zipSync, strToU8 } from "fflate";
import { starterFiles } from "../components/admin/catalog/example";
import { buildOptions, outputs } from "../lib/package-build";
import { frameDocument } from "../lib/package-frame";
import {
  readArchive,
  asset,
  script,
  runtimeModules,
  validFile,
  MAX_UNPACKED,
} from "../../api/src/catalog/archive";
import { validatePackageContent as validateContent, slug as slugSchema } from "../../api/src/catalog/schema";
import { previewDocument } from "./package-preview";

const help = [
  "npm run effect -- <command> [folder] [options]",
  "  doctor                       Report offline tool availability",
  "  init <folder> [--runtime dom|react] [--slug name]   Create a new package",
  "  check <folder|zip>            Validate content and compile in memory",
  "  preview <folder|zip>          Create an offline interactive HTML preview",
  "  pack <folder>                 Create an uploadable versioned ZIP",
  "  --out <file>                  Output file for pack or preview",
  "  --force                       Replace an existing output file",
  "  --json                        Print a machine-readable result",
  "No login, dependency installation, or uploads. Run check before publishing.",
].join("\n");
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

async function archive(root: string) {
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
async function main() {
  const {
    values,
    positionals: [command, input, ...extra],
  } = parseArgs({
    allowPositionals: true,
    options: {
      json: { type: "boolean" },
      force: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      slug: { type: "string" },
      runtime: { type: "string" },
      out: { type: "string" },
    },
  });
  if (!command || values.help) return { help };
  if (command === "doctor")
    return { node: process.version, formatVersions: [1, 2], offline: true, loginRequired: false };
  if (!input || extra.length || !["init", "check", "preview", "pack"].includes(command)) throw Error(help);
  const root = resolve(input);
  if (command === "init") {
    const runtime = values.runtime ?? "react";
    if (runtime !== "react" && runtime !== "dom") throw Error("Expected --runtime react or dom");
    const slug = slugSchema.parse(values.slug ?? basename(root));
    if (existsSync(root)) throw Error("Choose a new folder: " + root);
    const files = starterFiles(slug, runtime);
    mkdirSync(root, { recursive: true });
    for (const [name, data] of Object.entries(files)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), data, { flag: "wx" });
    }
    return { slug, runtime, folder: root, files: Object.keys(files) };
  }
  const isFile = lstatSync(root).isFile();
  if (isFile && (command === "pack" || !root.endsWith(".zip") || lstatSync(root).size > 4194304))
    throw Error("Expected a package folder or a ZIP up to 4 MB");
  const bytes = isFile ? readFileSync(root) : await archive(realpathSync(root));
  const { manifest, entries } = readArchive(bytes);
  const { slug, version, runtime } = manifest;
  const raw = manifest.content as { guide?: { related?: { slug: string }[] } } | undefined;
  const content = raw
    ? validateContent(
        { ...raw, packageId: "preview" },
        slug,
        new Set((raw.guide?.related ?? []).map((r) => r.slug)),
      )
    : null;
  const result = await build(buildOptions(entries, manifest));
  const compiled = outputs(result.outputFiles);
  const summary = {
    slug,
    version,
    runtime,
    bytes: bytes.length,
    files: Object.keys(entries),
    content: content ? "validated" : "complete in admin",
    imports: manifest.imports,
  };
  if (command === "check") return summary;
  const ext = command === "preview" ? ".html" : ".zip";
  const file = resolve(values.out ?? join(isFile ? dirname(root) : root, "out", slug + "-" + version + ext));
  if (!file.endsWith(ext) || file === root || (existsSync(file) && lstatSync(file).isSymbolicLink()))
    throw Error("Expected an output " + ext + " file");
  mkdirSync(dirname(file), { recursive: true });
  let data: string | Uint8Array = bytes;
  if (command === "preview") {
    const engine = await build({
      entryPoints: [fileURLToPath(new URL("./demo-engine.js", import.meta.url))],
      write: false,
      bundle: true,
      minify: true,
      platform: "browser",
      define: { "process.env.NODE_ENV": '"production"' },
    });
    const html = frameDocument(engine.outputFiles[0].text, compiled);
    data = previewDocument(slug, version, html, content?.spec.params ?? []);
  }
  if (existsSync(file) && !values.force) throw Error("File exists. Bump version or use --force: " + file);
  writeFileSync(file, data, { flag: values.force ? "w" : "wx" });
  return { ...summary, file };
}
const json = process.argv.includes("--json");
main()
  .then((result) => {
    if (json) console.log(JSON.stringify({ ok: true, ...result }));
    else console.log("help" in result ? result.help : JSON.stringify(result, null, 2));
  })
  .catch((error) => {
    const message = error instanceof Error ? error.message : "Invalid package";
    console.error(json ? JSON.stringify({ ok: false, error: message }) : message);
    process.exitCode = 1;
  });
