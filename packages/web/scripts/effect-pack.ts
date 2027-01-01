import { readFileSync, writeFileSync, existsSync, lstatSync, mkdirSync, realpathSync } from "node:fs";
import { basename, resolve, join, dirname } from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { archive } from "./package-archive";
import { starterFiles } from "../components/admin/catalog/example";
import { buildOptions, outputs } from "../lib/package-build";
import { frameDocument } from "../lib/package-frame";
import { readArchive } from "../../api/src/catalog/archive";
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
