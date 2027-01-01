import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
await mkdir("public/demo-runtime", { recursive: true });
await copyFile(require.resolve("esbuild-wasm/esbuild.wasm"), "public/demo-runtime/esbuild.wasm");
await build({
  entryPoints: ["scripts/demo-engine.js"],
  outfile: "public/demo-runtime/react.js",
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
});
