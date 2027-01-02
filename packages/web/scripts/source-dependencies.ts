import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { displaySourcePath, resolveEffectSourcePath } from "../lib/effect-source";
import type { SourceDependencies } from "../lib/source-dependencies";

// Only the CLI and tests import the compiler. Analyze emitted JS so type-only
// imports disappear and the automatic React JSX runtime is included.
export function runtimeImports(source: string, fileName: string) {
  const { outputText } = ts.transpileModule(source, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      removeComments: true,
    },
  });
  return ts.preProcessFile(outputText, true, true).importedFiles.map((f) => f.fileName);
}

export function inspectSource(entry: string, root = process.cwd()): SourceDependencies {
  const base = realpathSync(root);
  const relative = (file: string) => displaySourcePath(path.relative(base, file));
  const main = resolveEffectSourcePath(entry, base);
  const seen = new Set<string>();
  const direct = new Set<string>();
  const packages = new Set<string>();
  let alias = false;
  let theme = false;
  let localeType = false;
  let stageLight = false;

  function visit(file: string) {
    const name = relative(file);
    if (!/^(components|content|lib)\/.+\.tsx?$/.test(name) || relative(realpathSync(file)) !== name) {
      throw new Error(`Unsupported source dependency in ${entry}`);
    }
    if (seen.has(name)) return;
    seen.add(name);
    const source = readFileSync(file, "utf8");
    localeType ||= /import type \{ Locale \} from ["']@\/lib\/i18n["']/.test(source);
    theme ||= /--(?:demo|color)-|demoSurface|\b(?:bg|text|border)-(?:ink|muted|line|surface|accent)\b/.test(source);
    stageLight ||= source.includes("stage-light:");

    for (const id of runtimeImports(source, file)) {
      const isAlias = id.startsWith("@/");
      if (!isAlias && !id.startsWith(".")) {
        if (!/^(?:@[\w.-]+\/)?[\w-]+(?:\/|$)/.test(id)) throw new Error(`Invalid import in ${name}`);
        packages.add(id.split("/").slice(0, id.startsWith("@") ? 2 : 1).join("/"));
        continue;
      }

      alias ||= isAlias;
      if (id.endsWith(".css")) {
        const candidate = isAlias
          ? path.join(base, id.slice(2))
          : path.resolve(path.dirname(file), id);
        const assetName = relative(realpathSync(candidate));
        if (!/^components\/.+\.css$/.test(assetName)) {
          throw new Error(`Unsupported stylesheet dependency in ${entry}`);
        }
        if (file === main) direct.add(assetName);
        seen.add(assetName);
        continue;
      }
      const resolved = ts.resolveModuleName(id, file, {
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        baseUrl: base,
        paths: { "@/*": ["./*"] },
      }, ts.sys).resolvedModule;
      if (!resolved) throw new Error(`Unresolved import ${id} in ${name}`);
      const next = resolved.resolvedFileName;
      if (file === main && relative(next) !== entry) direct.add(relative(next));
      visit(next);
    }
  }

  visit(main);
  return {
    direct: [...direct].sort(),
    indirect: [...seen].filter((name) => name !== entry && !direct.has(name)).sort(),
    packages: [...packages].sort(),
    alias, theme, stageLight, localeType,
  };
}
