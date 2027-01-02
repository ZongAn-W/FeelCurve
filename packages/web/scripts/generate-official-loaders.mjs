#!/usr/bin/env node
// Generate one lazy import function per official effect. The map itself is
// small; webpack creates a separate client chunk for every referenced module.
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { verifySnapshot } from "./official-snapshot.mjs";
import { assertStylesScoped, scopeOfficialCss } from "./official-css.mjs";
import { officialGraphFingerprint } from "./official-graph.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "..");
const registry = await readFile(join(web, "content/effects/registry.ts"), "utf8");
const imports = new Map();
for (const match of registry.matchAll(/^import\s*\{\s*([A-Za-z0-9_]+)\s*\}\s*from\s*"\.\/([^"]+)";/gm)) {
  imports.set(match[2], match[1]);
}
const registered = new Set(
  (registry.match(/export const effectModules:[\s\S]*?= \[([\s\S]*?)\];/)?.[1] ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean),
);
if (registered.size < 200 || registered.size > 250) {
  throw Error("Registry entry parser found " + registered.size + " effects");
}
const snapshot = await verifySnapshot();
const graphFingerprint = await officialGraphFingerprint(snapshot.digest, web);
const snapshotted = new Set(snapshot.packages.map((p) => p.slug));
const loaders = [...imports]
  .filter(([, name]) => registered.has(name))
  .sort(([a], [b]) => a.localeCompare(b));
if (loaders.length !== registered.size) {
  throw Error("Registry has effects without a matching import: " + loaders.length + "/" + registered.size);
}
const missingSnapshot = [...imports].filter(([, name]) => registered.has(name)).map(([dir]) => dir).filter((slug) => !snapshotted.has(slug));
if (missingSnapshot.length) {
  throw Error("Registered official effects are missing from the snapshot: " + missingSnapshot.join(", "));
}
const nativeSlugs = new Set([...imports].filter(([, name]) => registered.has(name)).map(([dir]) => dir));

const generatedRoot = join(web, "content/effects/official/generated");
const sourceRoot = join(web, "components/effects/official");
await rm(generatedRoot, { recursive: true, force: true });
await rm(sourceRoot, { recursive: true, force: true });

const extras = [];
for (const pkg of snapshot.packages.filter((entry) => !nativeSlugs.has(entry.slug))) {
  if (!["react", "dom"].includes(pkg.runtime)) {
    throw Error("Unsupported snapshot runtime for " + pkg.slug + ": " + pkg.runtime);
  }
  const from = join(web, "official-snapshot/packages", pkg.slug);
  const to = join(generatedRoot, pkg.slug, "package");
  await mkdir(to, { recursive: true });
  await cp(from, to, { recursive: true });
  for (const name of ["manifest.json", "content.json", "LICENSE", "package-lock.json"]) {
    await rm(join(to, name), { force: true });
  }
  const manifest = JSON.parse(await readFile(join(from, "manifest.json"), "utf8"));
  const entryPath = manifest.entry;
  if (!entryPath || entryPath.includes("..") || entryPath.startsWith("/") || entryPath.includes("\\")) {
    throw Error("Unsafe official entry for " + pkg.slug);
  }
  const entryFile = join(to, ...entryPath.split("/"));
  const entrySource = await readFile(entryFile, "utf8");
  if (/^\s*(?:import|export)\s[^;]*\bfrom\s*["'](?:https?:|data:)/m.test(entrySource)) {
    throw Error("Official entry imports a remote module: " + pkg.slug);
  }
  const generatedFiles = await readdir(to, { recursive: true, withFileTypes: true });
  for (const file of generatedFiles) {
    if (file.isFile() && /\.(?:ts|tsx)$/.test(file.name)) {
      const path = join(file.parentPath, file.name);
      const source = await readFile(path, "utf8");
      if (!source.startsWith("// @ts-nocheck")) {
        await writeFile(path, "// @ts-nocheck\n" + source);
      }
    }
  }
  let usesViewportUnits = false;
  for (const file of generatedFiles) {
    if (!file.isFile() || !file.name.endsWith(".css")) continue;
    const path = join(file.parentPath, file.name);
    const scoped = scopeOfficialCss(await readFile(path, "utf8"), pkg.slug);
    assertStylesScoped(scoped.css, pkg.slug);
    await writeFile(path, scoped.css);
    usesViewportUnits ||= scoped.usesViewportUnits;
  }
  const content = JSON.parse(await readFile(join(from, "content.json"), "utf8"));
  const sourceEntry = manifest.source ?? entryPath;
  if (typeof sourceEntry !== "string" || sourceEntry.includes("..") || sourceEntry.startsWith("/") || sourceEntry.includes("\\")) {
    throw Error("Unsafe official source for " + pkg.slug);
  }
  const sourceTo = join(sourceRoot, pkg.slug);
  await mkdir(sourceTo, { recursive: true });
  // Keep the package-relative import graph intact for the source tab and
  // dependency manifest (for example `../styles.css` next to `src/main.ts`).
  await cp(from, sourceTo, { recursive: true });
  for (const name of ["manifest.json", "content.json", "LICENSE", "package-lock.json"]) {
    await rm(join(sourceTo, name), { force: true });
  }
  for (const file of await readdir(sourceTo, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !/\.(?:ts|tsx)$/.test(file.name)) continue;
    const path = join(file.parentPath, file.name);
    const source = await readFile(path, "utf8");
    if (!source.startsWith("// @ts-nocheck")) {
      await writeFile(path, "// @ts-nocheck\n" + source);
    }
  }
  content.spec.sourcePath = "components/effects/official/" + pkg.slug + "/" + sourceEntry.split("/").join("/");
  extras.push(content);

  const adapterPath = join(generatedRoot, pkg.slug, "adapter.tsx");
  const modulePath = "./package/" + entryPath.replace(/\.(?:tsx|ts|jsx|js)$/, "");
  const adapter =
    pkg.runtime === "react"
      ? [
          "// @ts-nocheck",
          "// Generated by scripts/generate-official-loaders.mjs. Do not edit.",
          '"use client";',
          'import type { ComponentProps } from "react";',
          'import type { EffectModule } from "@/content/effects/types";',
          `import SourceDemo from ${JSON.stringify(modulePath)};`,
          'type Props = ComponentProps<EffectModule["Demo"]>;',
          `const Demo = (props: Props) => <div data-official-scope=${JSON.stringify(pkg.slug)} style={${usesViewportUnits ? '{display:"block",width:"100%",height:"100%",containerType:"size",position:"relative",overflow:"hidden",isolation:"isolate"}' : '{display:"contents"}'}}><SourceDemo {...props} /></div>;`,
          'export const officialModule: Pick<EffectModule, "Demo"> = { Demo };',
          "",
        ].join("\n")
      : [
          "// @ts-nocheck",
          "// Generated by scripts/generate-official-loaders.mjs. Do not edit.",
          '"use client";',
          'import { useEffect, useRef, useState, type ComponentProps } from "react";',
          'import type { EffectModule } from "@/content/effects/types";',
          `import mount from ${JSON.stringify(modulePath)};`,
          'type Props = ComponentProps<EffectModule["Demo"]>;',
          "type State = Parameters<typeof mount>[1];",
          "type Instance = ReturnType<typeof mount>;",
          "function readState(host: HTMLElement, props: Props): State {",
          "  const rect = host.getBoundingClientRect();",
          "  return {",
          "    params: props.params,",
          "    locale: props.locale,",
          '    stageTheme: props.stageTheme ?? "dark",',
          "    compact: props.compact,",
          "    hold: Boolean(props.hold),",
          "    visible: props.preview?.visible ?? true,",
          '    reducedMotion: typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches,',
          "    width: Math.round(rect.width) || (typeof window === \"undefined\" ? 1 : window.innerWidth),",
          "    height: Math.round(rect.height) || (typeof window === \"undefined\" ? 1 : window.innerHeight),",
          '    pixelRatio: typeof window === "undefined" ? 1 : Math.min(2, window.devicePixelRatio || 1),',
          "    replay: props.preview?.replay ?? 0,",
          "    preview: props.preview,",
          "  };",
          "}",
          "export function Demo(props: Props) {",
          "  const hostRef = useRef<HTMLDivElement>(null);",
          "  const propsRef = useRef(props);",
          "  const instanceRef = useRef<Instance>();",
          "  const [failed, setFailed] = useState(false);",
          "  propsRef.current = props;",
          "  useEffect(() => {",
          "    const host = hostRef.current;",
          "    if (!host) return;",
          "    const controller = new AbortController();",
          "    let disposed = false;",
          "    const update = () => {",
          "      if (disposed) return;",
          "      try {",
          "        const next = readState(host, propsRef.current);",
          "        const instance = instanceRef.current;",
          '        if (instance && typeof instance === "object") instance.update?.(next);',
          "      } catch (error) {",
          '        console.error("Official effect update failed", error);',
          "        setFailed(true);",
          "      }",
          "    };",
          "    try {",
          "      instanceRef.current = mount(host, readState(host, propsRef.current), { signal: controller.signal });",
          "    } catch (error) {",
          '      console.error("Official effect mount failed", error);',
          "      setFailed(true);",
          "      return;",
          "    }",
          '    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);',
          "    observer?.observe(host);",
          '    const media = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;',
          '    media?.addEventListener?.("change", update);',
          "    return () => {",
          "      disposed = true;",
          "      controller.abort();",
          "      observer?.disconnect();",
          '      media?.removeEventListener?.("change", update);',
          "      const instance = instanceRef.current;",
          "      instanceRef.current = undefined;",
          "      try {",
          '        if (typeof instance === "function") instance();',
          '        else if (instance && typeof instance === "object") instance.dispose?.();',
          "      } catch (error) {",
          '        console.error("Official effect dispose failed", error);',
          "      }",
          "    };",
          "  }, []);",
          "  useEffect(() => {",
          "    const host = hostRef.current;",
          "    if (!host) return;",
          "    try {",
          "      const instance = instanceRef.current;",
          '      if (instance && typeof instance === "object") instance.update?.(readState(host, props));',
          "    } catch (error) {",
          '      console.error("Official effect update failed", error);',
          "      setFailed(true);",
          "    }",
          "  }, [props.params, props.locale, props.stageTheme, props.compact, props.hold, props.preview?.visible, props.preview?.play, props.preview?.replay]);",
          "  if (failed) {",
          "    return (",
          `      <div data-official-scope=${JSON.stringify(pkg.slug)} role="status" className="fc-official-placeholder">`,
          '        {props.locale === "zh" ? "动效暂时无法显示。" : "This effect can’t be shown right now."}',
          "      </div>",
          "    );",
          "  }",
          "  return (",
          `    <div ref={hostRef} data-official-scope=${JSON.stringify(pkg.slug)} data-official-native="" style={{width:"100%",height:props.compact?"100%":"clamp(290px, 26vw, 360px)",containerType:"size",position:"relative",overflow:"hidden",isolation:"isolate"}} />`,
          "  );",
          "}",
          'export const officialModule: Pick<EffectModule, "Demo"> = { Demo };',
          "",
        ].join("\n");
  await writeFile(adapterPath, adapter);
}

const lines = [
  "// Generated by scripts/generate-official-loaders.mjs. Do not edit.",
  'import type { EffectModule } from "./types";',
  "",
  "export const officialLoaders: Record<string, () => Promise<Pick<EffectModule, \"Demo\">>> = {",
  ...loaders.map(
    ([dir, name]) =>
      `  ${JSON.stringify(dir)}: async () => (await import(${JSON.stringify("./" + dir)})).${name},`,
  ),
  ...extras.map(
    (content) =>
      `  ${JSON.stringify(content.spec.slug)}: async () => (await import(${JSON.stringify("./official/generated/" + content.spec.slug + "/adapter")})).officialModule,`,
  ),
  "};",
  "",
  "// Only reviewed, committed snapshot packages may enter the official graph.",
  `export const officialSnapshotDigest = ${JSON.stringify(snapshot.digest)};`,
  `export const officialGraphFingerprint = ${JSON.stringify(graphFingerprint)};`,
  `export const officialSnapshotSlugs: readonly string[] = ${JSON.stringify([...snapshotted].sort())};`,
  "",
];
await writeFile(join(web, "content/effects/official-loaders.generated.ts"), lines.join("\n"));
await writeFile(
  join(web, "content/effects/official-installed.generated.ts"),
  [
    "// Generated by scripts/generate-official-loaders.mjs. Do not edit.",
    'import type { Content } from "@/lib/catalog-runtime";',
    "",
    "// Reviewed packages that are in the committed snapshot but not yet in the",
    "// site's native registry. They are compiled with the site's React build.",
    `export const installedOfficialContent: Content[] = ${JSON.stringify(extras, null, 2)};`,
    "",
  ].join("\n"),
);
console.log(`Generated ${loaders.length} native and ${extras.length} snapshot official loaders`);
