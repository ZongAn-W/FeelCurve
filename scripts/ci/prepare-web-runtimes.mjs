#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./scopes.mjs";

const web = path.join(ROOT, "packages", "web");
const runtimeDir = path.join(web, "public", "demo-runtime");
const manifest = path.join(runtimeDir, "runtime-manifest.json");

// These generated runtimes are intentionally gitignored so published user
// packages keep stable URLs. A fresh checkout needs both supported versions
// before the web tests or the Next.js build can run.
const bootstrapVersions = ["legacy-1", "react19.3.1-motion14.6.0-1"];

function runBuild(args) {
  const result = spawnSync(process.execPath, ["scripts/build-demo-runtime.mjs", ...args], {
    cwd: web,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!existsSync(manifest)) {
  mkdirSync(runtimeDir, { recursive: true });
  for (const version of bootstrapVersions) runBuild(["--build", version]);
}

const wasmSource = path.join(ROOT, "node_modules", "esbuild-wasm", "esbuild.wasm");
const wasmTarget = path.join(runtimeDir, "esbuild.wasm");
if (!existsSync(wasmTarget) && existsSync(wasmSource)) copyFileSync(wasmSource, wasmTarget);

runBuild([]);
