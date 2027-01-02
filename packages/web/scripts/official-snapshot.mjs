#!/usr/bin/env node
// Create, sync and verify the committed official-package input.
// Generation needs the private effects checkout; site builds only need this
// package's committed snapshot. No timestamp or absolute path enters it.
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "..");
const target = join(web, "official-snapshot");
const skipDirs = new Set(["out", "dist", "node_modules", ".git", ".next"]);
const skipExt = new Set([".zip", ".tgz", ".map"]);
// Git checkouts use LF or CRLF depending on the machine. Digest the reviewed
// text as LF so a snapshot generated on Windows verifies in a Linux build and
// vice versa. Binary assets keep their exact bytes.
const textExt = new Set([
  ".json", ".ts", ".tsx", ".js", ".mjs", ".cjs", ".css", ".md", ".txt",
  ".svg", ".html", ".yml", ".yaml",
]);
const sha = (data) => createHash("sha256").update(data).digest("hex");
function canonicalBytes(path, data) {
  if (!textExt.has(extname(path).toLowerCase()) && basename(path) !== "LICENSE") return data;
  return Buffer.from(data.toString("utf8").replaceAll("\r\n", "\n"), "utf8");
}
const posix = (path) => path.split(sep).join("/");
function packagePath(value, label) {
  if (
    typeof value !== "string" ||
    !value ||
    value.startsWith("/") ||
    value.includes("\\") ||
    value.split("/").some((part) => !part || part === "." || part === "..")
  )
    throw Error(`Snapshot ${label} path`);
  return value;
}

async function files(root, current = root, result = []) {
  for (const entry of (await readdir(current, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    if (entry.isSymbolicLink()) throw Error("Snapshot source may not contain symlinks");
    const path = join(current, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) await files(root, path, result);
    } else if (entry.isFile() && !skipExt.has(extname(entry.name).toLowerCase())) {
      result.push({ path: posix(relative(root, path)), file: path });
    }
  }
  return result;
}

export async function digestPackage(directory) {
  const entries = [];
  for (const item of await files(directory)) {
    const data = canonicalBytes(item.path, await readFile(item.file));
    entries.push({ path: item.path, sha256: sha(data), size: data.length });
  }
  return {
    files: entries,
    digest: sha(entries.map((f) => `${f.path}\0${f.sha256}\0${f.size}`).join("\n")),
  };
}

export async function verifySnapshot(root = target) {
  const snapshot = JSON.parse(await readFile(join(root, "snapshot.json"), "utf8"));
  if (snapshot.schemaVersion !== 1 || !Array.isArray(snapshot.packages))
    throw Error("Snapshot schema");
  if (
    typeof snapshot.source?.repository !== "string" ||
    !snapshot.source.repository ||
    !/^[a-f0-9]{40}$/.test(String(snapshot.source?.commit))
  )
    throw Error("Snapshot source");
  if (!(snapshot.limits?.maxPackageBytes > 0)) throw Error("Snapshot limits");
  const seen = new Set();
  for (const pkg of snapshot.packages) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pkg.slug) || seen.has(pkg.slug))
      throw Error("Snapshot slug " + pkg.slug);
    seen.add(pkg.slug);
    const directory = join(root, "packages", pkg.slug);
    const manifest = JSON.parse(await readFile(join(directory, "manifest.json"), "utf8"));
    if (manifest.slug !== pkg.slug || manifest.version !== pkg.version || manifest.formatVersion !== 2)
      throw Error("Snapshot manifest " + pkg.slug);
    if (!/^[a-z0-9][a-z0-9.-]*$/.test(String(pkg.version)) || !["react", "dom"].includes(pkg.runtime))
      throw Error("Snapshot package version or runtime " + pkg.slug);
    if (pkg.runtime !== manifest.runtime) throw Error("Snapshot runtime " + pkg.slug);
    const entry = packagePath(manifest.entry, "entry");
    const source = packagePath(manifest.source, "source");
    const contentPath = packagePath(manifest.content, "content");
    if (pkg.entry !== entry || pkg.source !== source || pkg.content !== contentPath)
      throw Error("Snapshot descriptor " + pkg.slug);
    const actual = await digestPackage(directory);
    if (actual.digest !== pkg.digest) throw Error("Snapshot digest " + pkg.slug);
    if (JSON.stringify(actual.files) !== JSON.stringify(pkg.files))
      throw Error("Snapshot file list " + pkg.slug);
    const listed = new Set(actual.files.map((file) => file.path));
    if (!listed.has(entry) || !listed.has(source) || !listed.has(contentPath) || !listed.has("LICENSE"))
      throw Error("Snapshot entry, source, content or license " + pkg.slug);
    const content = JSON.parse(await readFile(join(directory, ...contentPath.split("/")), "utf8"));
    if (content?.spec?.slug !== pkg.slug) throw Error("Snapshot content slug " + pkg.slug);
    const license = canonicalBytes("LICENSE", await readFile(join(directory, "LICENSE")));
    if (!license.toString("utf8").trim() || sha(license) !== pkg.licenseDigest)
      throw Error("Snapshot license " + pkg.slug);
    const total = actual.files.reduce((sum, f) => sum + f.size, 0);
    if (total > (snapshot.limits?.maxPackageBytes ?? 2_000_000))
      throw Error("Snapshot package budget " + pkg.slug);
  }
  const packageEntries = await readdir(join(root, "packages"), { withFileTypes: true });
  if (packageEntries.some((entry) => !entry.isDirectory())) throw Error("Snapshot package entry type");
  const packageDirs = packageEntries.map((entry) => entry.name);
  if (packageDirs.some((name) => !seen.has(name))) throw Error("Snapshot has an unlisted package");
  const digest = sha(snapshot.packages.map((p) => `${p.slug}\0${p.version}\0${p.digest}`).join("\n"));
  if (digest !== snapshot.digest) throw Error("Snapshot aggregate digest");
  return snapshot;
}

export async function createSnapshot(source, destination = target) {
  const sourceRoot = resolve(source);
  const commit = execFileSync("git", ["-C", sourceRoot, "rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const dirty = execFileSync("git", ["-C", sourceRoot, "status", "--porcelain"], {
    encoding: "utf8",
  }).trim();
  if (dirty) throw Error("Official source checkout has uncommitted changes");
  const dirs = (await readdir(sourceRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !skipDirs.has(entry.name))
    .map((entry) => entry.name)
    .sort();
  const packages = [];
  await rm(destination, { recursive: true, force: true });
  await mkdir(join(destination, "packages"), { recursive: true });
  for (const slug of dirs) {
    const from = join(sourceRoot, slug);
    let manifest;
    try {
      manifest = JSON.parse(await readFile(join(from, "manifest.json"), "utf8"));
    } catch {
      continue; // Repository support files are not packages.
    }
    if (manifest.formatVersion !== 2 || manifest.slug !== slug)
      throw Error("Unsupported official manifest " + slug);
    const to = join(destination, "packages", slug);
    await mkdir(to, { recursive: true });
    for (const item of await files(from)) {
      const destinationFile = join(to, ...item.path.split("/"));
      await mkdir(dirname(destinationFile), { recursive: true });
      await cp(item.file, destinationFile);
    }
    const license = canonicalBytes("LICENSE", await readFile(join(to, "LICENSE")));
    const digest = await digestPackage(to);
    packages.push({
      slug,
      version: manifest.version,
      formatVersion: manifest.formatVersion,
      runtime: manifest.runtime,
      entry: manifest.entry,
      content: manifest.content,
      source: manifest.source,
      license: "LICENSE",
      licenseDigest: sha(license),
      ...digest,
    });
  }
  const snapshot = {
    schemaVersion: 1,
    source: { repository: "feelcurve-effects", commit },
    limits: { maxPackageBytes: 2_000_000 },
    packages,
    digest: sha(packages.map((p) => `${p.slug}\0${p.version}\0${p.digest}`).join("\n")),
  };
  await writeFile(join(destination, "snapshot.json"), JSON.stringify(snapshot, null, 2) + "\n");
  await verifySnapshot(destination);
  return snapshot;
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--generate") {
    const source = args[1] ?? process.env.OFFICIAL_EFFECTS_DIR;
    if (!source) throw Error("Usage: official-snapshot.mjs --generate <effects checkout>");
    const snapshot = await createSnapshot(source);
    console.log(`Official snapshot: ${snapshot.packages.length} packages, ${snapshot.digest}`);
  } else {
    const snapshot = await verifySnapshot();
    console.log(`Official snapshot verified: ${snapshot.packages.length} packages, ${snapshot.digest}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
