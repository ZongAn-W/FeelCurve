#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { ROOT, SCOPE_NAMES, scopesFor } from "./scopes.mjs";

const args = process.argv.slice(2);
const all = args.includes("--all");
const dryRun = args.includes("--dry-run");
const baseIndex = args.indexOf("--base");
const base = baseIndex >= 0 ? args[baseIndex + 1] : null;
const scopes = scopesFor({ all, base });
const active = SCOPE_NAMES.filter((name) => scopes[name]);

if (!scopes.files.length && !all) {
  console.log("No changed files were found; nothing to check.");
  process.exit(0);
}

console.log(`Changed files: ${scopes.files.length}`);
for (const file of scopes.files.slice(0, 20)) console.log(`  ${file}`);
if (scopes.files.length > 20) console.log(`  ... and ${scopes.files.length - 20} more`);
console.log(`Checks selected: ${active.join(", ") || "none"}`);

const commands = [];
if (scopes.web || scopes.build) {
  commands.push([
    "Prepare web runtimes",
    process.execPath,
    ["scripts/ci/prepare-web-runtimes.mjs"],
  ]);
}
if (scopes.web) {
  commands.push(["Web typecheck", "npm", ["run", "typecheck", "--workspace", "@feelcurve/web"]]);
  commands.push(["Web tests", "npm", ["test", "--workspace", "@feelcurve/web"]]);
}
if (scopes.docs) {
  commands.push(["Effect docs check", "npm", ["run", "docs:effects:check", "--workspace", "@feelcurve/web"]]);
}
if (scopes.official) {
  commands.push([
    "Official snapshot check",
    process.execPath,
    ["packages/web/scripts/official-snapshot.mjs"],
  ]);
  commands.push([
    "Official loader check",
    process.execPath,
    ["packages/web/scripts/check-official-loaders.mjs"],
  ]);
}
if (scopes.api) {
  commands.push([
    "Prisma Client",
    "npm",
    ["run", "prisma:generate", "--workspace", "@feelcurve/api"],
  ]);
  commands.push(["API tests", "npm", ["test", "--workspace", "@feelcurve/api"]]);
}
if (scopes.build) {
  commands.push(["Web build", "npm", ["run", "build", "--workspace", "@feelcurve/web"]]);
}

if (!commands.length) {
  console.log("No scoped checks are needed for these files.");
  process.exit(0);
}
if (dryRun) {
  for (const [label, executable, commandArgs] of commands)
    console.log(`- ${label}: ${executable} ${commandArgs.join(" ")}`);
  process.exit(0);
}

const started = Date.now();
for (const [label, executable, commandArgs] of commands) {
  console.log(`\n>>> ${label}: ${executable} ${commandArgs.join(" ")}`);
  const result = spawnSync(executable, commandArgs, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`\n${label} failed with exit code ${result.status}. Remaining checks were not run.`);
    process.exit(result.status ?? 1);
  }
}
console.log(`\nAll selected checks passed in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
