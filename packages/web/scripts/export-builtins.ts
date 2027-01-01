import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { deepStrictEqual, strictEqual } from "node:assert";
import { build } from "esbuild";
import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import ts from "typescript";
import { livePromptModules } from "../content/effects/prompt-modules";
import {
  defaultParams,
  cardPreviewParams,
  normalizeParams,
  PROMPT_STACKS,
  VARIANTS,
  type EffectSpec,
} from "../content/effects/types";
import { guides } from "../content/effects/guides";
import { searchTerms } from "../content/effects/search-terms";
import { presetOverrides } from "../content/effects/presets";
import { effectCopy } from "../content/seo";
import { moduleFromContent, type Content } from "../lib/catalog-runtime";
import { parseReviews } from "../../api/src/catalog/ratings";
import { readArchive, runtimeModules } from "../../api/src/catalog/archive";
import { validatePackageContent } from "../../api/src/catalog/schema";
import { buildOptions, outputs } from "../lib/package-build";
import { frameDocument } from "../lib/package-frame";
import { previewDocument } from "./package-preview";
import { exportPromptData } from "./portable-prompts";
import { archive } from "./package-archive";

const web = fileURLToPath(new URL("../", import.meta.url));
const repo = path.resolve(web, "../..");
const read = (file: string) => readFileSync(path.resolve(web, file), "utf8").replace(/\r\n/g, "\n");
const globalCSS = read("app/(site)/globals.css");
const part = (start: string, end: string) => {
  const a = globalCSS.indexOf(start),
    b = globalCSS.indexOf(end, a + 1);
  if (a < 0 || b <= a) throw Error("Unknown CSS block " + start);
  return globalCSS.slice(a, b);
};
const stageCSS = [
  part('@import "tailwindcss";', "body::before"),
  part("\nh1,\nh2,", "\n.shell {"),
  part("\n.sr-only {", '\ninput[type="range"]:active').split("\n/* --- range")[0],
  part("\n.mono-label {", "\n@media (max-width: 900px)"),
  globalCSS.slice(globalCSS.lastIndexOf("@media (prefers-reduced-motion: reduce)")),
  "html,body,#demo {margin:0;width:100%;height:100%;overflow:hidden;background:transparent!important;}",
  ".demoStage{display:flex;justify-content:center;align-items:center;position:relative;width:100vw;height:100vh;background:transparent!important;isolation:isolate;}",
  ".fc-content{display:flex;align-items:center;justify-content:center;width:100%;flex:none;position:relative;transform-origin:center;}",
  '.fc-content>*{flex-shrink:0;max-width:100%}.libraryCard[data-stage="nav-indicator"] [role="tab"]{flex:1;padding-inline:5px;font-size:12px}',
  '.libraryCard[data-stage-theme="dark"]{--color-muted:#c1c6d0;--color-faint:#b0b6c2}.libraryCard[data-stage-theme="light"]{--color-muted:#454d5d;--color-faint:#545c6b}',
].join("\n");
const licenses = [
  read("../../LICENSE"),
  read("../../LICENSE-CONTENT-CC-BY-4.0"),
  read("../../node_modules/tailwindcss/LICENSE"),
].join("\n\n");
const ids = parseReviews(read("../../docs/effects/effect-product-review.md"));
const live = new Set(livePromptModules.map((m) => m.spec.slug));
const unix = (s: string) => s.replaceAll("\\", "/");
const resolveSource = (from: string, request: string) => {
  const root = request.startsWith("@/")
    ? request.slice(2)
    : path.posix.join(path.posix.dirname(from), request);
  if (
    !/^(components\/effects\/|content\/effects\/|lib\/(use-reduced-motion|i18n)$)/.test(root) ||
    root.includes("..")
  )
    throw Error("Unsupported dependency " + root);
  const hit = ["", ".tsx", ".ts", "/index.ts", "/index.tsx"]
    .map((ext) => root + ext)
    .find((f) => /\.tsx?$/.test(f) && existsSync(path.resolve(web, f)));
  if (!hit) throw Error("Cannot locate " + request + " from " + from);
  return hit;
};
function sources(spec: EffectSpec) {
  const slug = spec.slug,
    entry = "content/effects/" + slug + "/index.ts";
  const match = read(entry).match(/import\s+(\{?\s*\w+\s*\}?)\s+from\s+"(@\/components\/effects\/[^"]+)"/);
  if (!match) throw Error("Missing demo " + slug);
  const name = match[1].trim().replace(/[{} ]/g, "");
  const demo = resolveSource(entry, match[2]);
  const files = new Map<string, string>();
  function visit(file: string) {
    if (files.has(file)) return;
    let src = read(file);
    if (file === "lib/i18n.ts") src = 'export type Locale="zh"|"en";\n';
    if (file === "content/effects/types.ts") {
      src = src
        .replace(/^  (?:catalog|previewPackage)\?:.*$/gm, "")
        .replace(/^  \/\*\* The catalog grid.*$/m, "");
      src =
        src.slice(0, src.indexOf("/** The original 15")) +
        src.slice(src.indexOf("export function readNumber("));
    }
    files.set(file, src);
    const tree = ts.createSourceFile(file, src, ts.ScriptTarget.Latest);
    for (const stmt of [...tree.statements].reverse()) {
      if (!ts.isImportDeclaration(stmt) && !ts.isExportDeclaration(stmt)) continue;
      const expr = stmt.moduleSpecifier;
      if (!expr || !ts.isStringLiteral(expr)) continue;
      const req = expr.text;
      if (runtimeModules.includes(req)) continue;
      const dep = resolveSource(file, req);
      visit(dep);
      let ref = unix(path.relative(path.dirname(file), dep)).replace(/\.tsx?$/, "");
      if (!ref.startsWith(".")) ref = "./" + ref;
      src = src.slice(0, expr.getStart(tree)) + JSON.stringify(ref) + src.slice(expr.getEnd());
    }
    if (src.includes("@/")) throw Error("Unresolved alias " + file);
    files.set(file, src);
  }
  visit(demo);
  visit(spec.sourcePath);
  const wrapper = [
    'import {useLayoutEffect,useRef,type ComponentProps} from "react";',
    "import " + match[1].trim() + ' from "./src/' + demo.replace(/\.tsx?$/, "") + '";',
    'import "./styles.css";',
    "type Props=ComponentProps<typeof " +
      name +
      '> & {stageTheme?:"light"|"dark"; compact?:boolean; locale:"zh"|"en"};',
    "export default function Demo(props:Props){",
    "  const ref=useRef<HTMLDivElement>(null);",
    '  const theme=props.stageTheme??"dark";',
    "  useLayoutEffect(()=>{",
    "    document.documentElement.dataset.theme=theme;",
    '    document.documentElement.lang=props.locale==="zh"?"zh-CN":"en";',
    "  },[theme,props.locale]);",
    "  useLayoutEffect(()=>{",
    "    const node=ref.current!;",
    "    const resize=()=>{",
    "      const size=Math.min(1,(innerHeight-4)/Math.max(1,node.offsetHeight),(innerWidth-4)/Math.max(1,node.scrollWidth));",
    '      node.style.transform="scale("+size+")";',
    "    };",
    "    const observer=new ResizeObserver(resize);observer.observe(node);",
    '    window.addEventListener("resize",resize);resize();',
    '    return ()=>{observer.disconnect();window.removeEventListener("resize",resize)};',
    "  },[]);",
    '  return <div className={props.compact?"demoStage libraryCard":"demoStage"} data-stage="' +
      slug +
      '" data-stage-theme={theme}>',
    '    <div className="fc-content" ref={ref}><' + name + " {...props}/></div>",
    "  </div>;",
    "}",
    "",
  ].join("\n");
  return { files, wrapper };
}
async function makeCSS(text: string) {
  const scanner = new Scanner({ sources: [] });
  const classes = scanner.scanFiles([{ content: text, extension: "tsx" }]);
  const compiler = await compile(stageCSS, { base: web, onDependency: () => {} });
  return compiler.build(classes);
}
function assertSame(original: (typeof livePromptModules)[number], content: Content) {
  const portable = moduleFromContent({ ...content, packageId: "validation" });
  const { spec } = original;
  const samples = [
    defaultParams(spec),
    cardPreviewParams(spec),
    ...content.presets.map((pr) => normalizeParams(spec, { ...defaultParams(spec), ...pr.params })),
    ...[0, 1].map((i) =>
      Object.fromEntries(spec.params.map((p) => [p.key, p.kind === "number" ? (i ? p.max : p.min) : !!i])),
    ),
  ];
  let count = 0;
  for (const params of samples)
    for (const lang of ["zh", "en"] as const) {
      deepStrictEqual(portable.spec.extraRows?.(params, lang), original.spec.extraRows?.(params, lang));
      for (const stack of PROMPT_STACKS)
        for (const variant of VARIANTS) {
          for (const existingSource of variant === "retrofit" ? ["", "Component()\n\x60\x60\x60\n"] : [""]) {
            const args = { stack, variant, lang, params, existingSource };
            strictEqual(
              portable.buildPrompt(args),
              original.buildPrompt(args),
              [spec.slug, stack, lang, variant].join("/"),
            );
            count++;
          }
        }
    }
  return count;
}
async function main() {
  const { values } = parseArgs({
    options: { out: { type: "string" }, only: { type: "string" }, preview: { type: "boolean" } },
  });
  if (!values.out) throw Error("Specify a fresh --out directory");
  const dest = path.resolve(values.out);
  if (existsSync(dest) || dest.startsWith(web))
    throw Error("Choose a new output directory outside packages/web");
  mkdirSync(dest, { recursive: true });
  const results = [];
  const engine = values.preview
    ? (
        await build({
          entryPoints: [path.resolve(web, "scripts/demo-engine.js")],
          bundle: true,
          minify: true,
          write: false,
          platform: "browser",
          define: { "process.env.NODE_ENV": '"production"' },
        })
      ).outputFiles[0].text
    : "";
  const targets = livePromptModules.filter(
    (m) => !values.only || values.only.split(",").includes(m.spec.slug),
  );
  if (!targets.length) throw Error("No matching effects");
  for (const mod of targets) {
    const spec = mod.spec,
      slug = spec.slug;
    const dir = path.join(dest, slug);
    function write(name: string, bytes: string | Uint8Array) {
      const file = path.join(dir, name);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, bytes, { flag: "wx" });
    }
    const { files, wrapper } = sources(spec);
    const source = "src/" + spec.sourcePath;
    write(
      "manifest.json",
      JSON.stringify(
        {
          formatVersion: 2,
          slug,
          version: "1.0.0",
          runtime: "react",
          entry: "Demo.tsx",
          source,
          content: "content.json",
          imports: {},
        },
        null,
        2,
      ) + "\n",
    );
    write("Demo.tsx", wrapper);
    for (const [name, text] of files) write("src/" + name, text);
    write("styles.css", await makeCSS([...files.values(), wrapper].join("\n")));
    const original = (mod.buildPrompt as { instructions?: Content["instructions"] }).instructions;
    const promptData = original ? undefined : exportPromptData(mod);
    const content = {
      spec: { ...spec, sourcePath: source },
      guide: guides[slug],
      presets: presetOverrides[slug],
      search: searchTerms[slug],
      seo: effectCopy[slug],
      packageId: null,
      templates: {},
      promptData,
      instructions: original ?? {
        geometry: spec.description,
        behavior: [spec.tagline],
        avoid: guides[slug].limit,
      },
    };
    const text = JSON.stringify(content, null, promptData ? 0 : 2);
    if (JSON.stringify(content).length > 180000) throw Error("Content too large: " + slug);
    write("content.json", text + "\n");
    write(
      "LICENSE",
      "FeelCurve / " + spec.name.en + " · https://feelcurve.com/effects/" + slug + "\n\n" + licenses,
    );
    const zip = await archive(dir);
    const { entries, manifest } = readArchive(zip);
    const parsed = validatePackageContent(
      { ...(manifest.content as object), packageId: "check" },
      slug,
      live,
    );
    const checks = assertSame(mod, parsed as Content);
    const result = outputs((await build(buildOptions(entries, manifest))).outputFiles);
    write("out/" + slug + "-1.0.0.zip", zip);
    if (engine)
      write(
        "out/" + slug + "-1.0.0.html",
        previewDocument(slug, "1.0.0", frameDocument(engine, result), spec.params),
      );
    const archiveId = ids.find((i) => i.slug === slug)!.number;
    results.push({
      number: archiveId,
      slug,
      name: spec.name,
      source,
      files: Object.keys(entries).length,
      bytes: zip.length,
      promptChecks: checks,
    });
    if (results.length % 10 === 0 || targets.length < 10) console.log(results.length, slug, zip.length);
  }
  writeFileSync(path.join(dest, "migration-index.json"), JSON.stringify(results, null, 2) + "\n", {
    flag: "wx",
  });
  console.log(
    "Exported",
    results.length,
    "packages;",
    results.reduce((n, r) => n + r.promptChecks, 0),
    "comparisons.",
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
