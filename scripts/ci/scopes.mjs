#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const SCOPE_NAMES = ["web", "api", "docs", "official", "build"];

const OFFICIAL_PATHS = [
  "packages/web/official-snapshot/",
  "packages/web/content/effects/official/",
  "packages/web/components/effects/official/",
  "packages/web/content/effects/official-loaders.generated.ts",
  "packages/web/content/effects/official-installed.generated.ts",
  "packages/web/scripts/official-snapshot.mjs",
  "packages/web/scripts/generate-official-loaders.mjs",
  "packages/web/scripts/check-official-loaders.mjs",
  "packages/web/scripts/build-demo-runtime.mjs",
];

// Full production builds are reserved for routes, build configuration,
// shared runtime code, and the official package graph.
const BUILD_PATHS = [
  "packages/web/app/",
  "packages/web/next.config.",
  "packages/web/package.json",
  "packages/web/components/providers/",
  "packages/web/lib/",
  "packages/web/public/",
  "packages/web/middleware.ts",
  "packages/web/instrumentation.ts",
  "packages/web/official-snapshot/",
  "packages/web/content/effects/official/",
  "packages/web/components/effects/official/",
  "packages/web/content/effects/official-loaders.generated.ts",
  "packages/web/content/effects/official-installed.generated.ts",
  "packages/web/scripts/build-demo-runtime.mjs",
  "packages/web/scripts/generate-official-loaders.mjs",
  "packages/web/scripts/check-official-loaders.mjs",
  "package.json",
  "package-lock.json",
];

const matches = (file, rule) =>
  rule.endsWith("/") || rule.endsWith(".") ? file.startsWith(rule) : file === rule;

/**
 * Classify changed repository paths into the checks that need to run.
 * Keep this in sync with the commands in check-changed.mjs and the CI workflow.
 */
export function classifyChangedFiles(files) {
  const list = [...new Set(files.map((file) => file.replaceAll("\\", "/")))].sort();
  const has = (predicate) => list.some(predicate);
  const rootDependencies = has((file) => file === "package.json" || file === "package-lock.json");
  const sharedApiCatalog = has(
    (file) => file.startsWith("packages/api/src/catalog/") || file === "packages/api/prisma/schema.prisma",
  );
  const official = has((file) => OFFICIAL_PATHS.some((rule) => matches(file, rule)));
  const web =
    has((file) => file.startsWith("packages/web/") || file.startsWith("packages/api/src/catalog/")) ||
    fileIsSchema(list) ||
    rootDependencies ||
    official;
  const api =
    has((file) => file.startsWith("packages/api/") || file.startsWith("packages/api/prisma/")) ||
    sharedApiCatalog ||
    rootDependencies;
  const docs = has((file) => file.startsWith("docs/") || file.endsWith(".md"));
  const build = has(
    (file) =>
      BUILD_PATHS.some((rule) => matches(file, rule)) ||
      file === "packages/web/next.config.js" ||
      file === "packages/web/next.config.mjs" ||
      file === "packages/web/next.config.ts",
  );
  return { web, api, docs, official, build, files: list };
}

function fileIsSchema(files) {
  return files.some((file) => file === "packages/api/prisma/schema.prisma");
}

function git(args) {
  try {
    return execFileSync("git", args, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function lines(value) {
  return value ? value.split(/\r?\n/).filter(Boolean) : [];
}

export function collectChangedFiles({ base = null } = {}) {
  const files = new Set();
  const add = (result) => {
    for (const file of lines(result)) files.add(file);
  };
  const requestedBase = base || process.env.CHECK_BASE || ciBase();
  if (requestedBase) {
    add(git(["diff", "--name-only", `${requestedBase}...HEAD`]));
  } else if (git(["rev-parse", "--verify", "origin/main"])) {
    const mergeBase = git(["merge-base", "origin/main", "HEAD"]);
    if (mergeBase) add(git(["diff", "--name-only", mergeBase, "HEAD"]));
  }
  // Local runs include staged, unstaged, and untracked files. On CI the
  // checkout has no working-tree edits, so these commands add nothing.
  add(git(["diff", "--name-only"]));
  add(git(["diff", "--cached", "--name-only"]));
  add(git(["ls-files", "--others", "--exclude-standard"]));
  return [...files].sort();
}

function ciBase() {
  if (process.env.CI_BASE) return process.env.CI_BASE;
  if (process.env.GITHUB_EVENT_NAME === "pull_request" && process.env.GITHUB_BASE_REF)
    return `origin/${process.env.GITHUB_BASE_REF}`;
  if (process.env.GITHUB_EVENT_NAME === "push" && process.env.GITHUB_BEFORE) return process.env.GITHUB_BEFORE;
  return null;
}

export function scopesFor({ all = false, base = null } = {}) {
  if (all) return { web: true, api: true, docs: true, official: true, build: true, files: [] };
  return classifyChangedFiles(collectChangedFiles({ base }));
}

if (import.meta.url === `file://${process.argv[1]?.replaceAll("\\", "/")}` || process.argv[1]?.endsWith("scopes.mjs")) {
  const args = process.argv.slice(2);
  const all = args.includes("--all");
  const baseIndex = args.indexOf("--base");
  const base = baseIndex >= 0 ? args[baseIndex + 1] : null;
  const scopes = scopesFor({ all, base });
  if (args.includes("--github-output") && process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      SCOPE_NAMES.map((name) => `${name}=${scopes[name] ? "true" : "false"}`).join("\n") + "\n",
    );
  }
  if (args.includes("--json")) console.log(JSON.stringify(scopes, null, 2));
  else {
    console.log(`Changed files: ${scopes.files.length}`);
    for (const file of scopes.files.slice(0, 30)) console.log(`  ${file}`);
    if (scopes.files.length > 30) console.log(`  ... and ${scopes.files.length - 30} more`);
    console.log(`Scopes: ${SCOPE_NAMES.filter((name) => scopes[name]).join(", ") || "none"}`);
  }
}
