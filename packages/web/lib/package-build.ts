import type { BuildOptions, Loader, OutputFile } from "esbuild-wasm";
import { runtimeModules, validateSize, type Manifest } from "../../api/src/catalog/archive";

export function buildOptions(
  entries: Record<string, Uint8Array>,
  manifest: Manifest,
): BuildOptions & { write: false } {
  return {
    stdin: {
      contents:
        'export {default} from "./' + manifest.entry + '";export const runtime="' + manifest.runtime + '";',
      sourcefile: "entry.js",
    },
    bundle: true,
    write: false,
    format: "iife",
    globalName: "Effect",
    outdir: "out",
    jsx: "automatic",
    platform: "browser",
    minify: true,
    logLevel: "silent",
    plugins: [
      {
        name: "zip",
        setup(build) {
          build.onResolve({ filter: /.*/ }, (args) => {
            if (Object.hasOwn(manifest.imports, args.path))
              return { path: manifest.imports[args.path], namespace: "zip" };
            if (runtimeModules.includes(args.path)) return { path: args.path, namespace: "runtime" };
            if (!args.path.startsWith(".")) throw Error("Unsupported dependency: " + args.path);
            const parts = args.importer.split("/").slice(0, -1);
            for (const s of args.path.split("/")) {
              if (s === "..") {
                if (!parts.pop()) throw Error("ZIP_PATH");
              } else if (s !== ".") parts.push(s);
            }
            const path = [
              "",
              ".tsx",
              ".ts",
              ".jsx",
              ".js",
              ".mjs",
              ".json",
              "/index.ts",
              "/index.tsx",
              "/index.js",
              "/index.jsx",
            ]
              .map((ext) => parts.join("/") + ext)
              .find((p) => Object.hasOwn(entries, p));
            if (!path) throw Error("Missing file: " + args.path);
            return { path, namespace: "zip" };
          });
          build.onLoad({ filter: /.*/, namespace: "runtime" }, (args) => ({
            contents: "module.exports=globalThis.FC[" + JSON.stringify(args.path) + "]",
          }));
          build.onLoad({ filter: /.*/, namespace: "zip" }, (args) => {
            const ext = args.path.split(".").pop()!;
            const loader: Loader =
              ext === "mjs"
                ? "js"
                : ["tsx", "ts", "jsx", "js", "css", "json"].includes(ext)
                  ? (ext as Loader)
                  : ["glsl", "wgsl", "vert", "frag", "obj", "txt", "csv"].includes(ext)
                    ? "text"
                    : "dataurl";
            return { contents: entries[args.path], loader };
          });
        },
      },
    ],
  };
}
export function outputs(files: OutputFile[]) {
  const js = files.find((f) => f.path.endsWith(".js"))?.text ?? "";
  const css = files.find((f) => f.path.endsWith(".css"))?.text ?? "";
  validateSize(js, css);
  return { js, css };
}
