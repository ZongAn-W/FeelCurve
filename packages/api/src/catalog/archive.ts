import { unzipSync, strFromU8 } from "fflate";

export const MAX_ZIP = 4 * 1024 * 1024;
export const MAX_UNPACKED = 8 * 1024 * 1024;
export const runtimeModules = ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "motion/react"];
export const LEGACY_RUNTIME_VERSION = "legacy-1";
export const supportedRuntimeVersions = [
  LEGACY_RUNTIME_VERSION,
  "react19.3.1-motion14.6.0-1",
] as const;
export const script = /\.(?:tsx?|jsx?|mjs)$/;
export const asset =
  /\.(?:css|json|svg|png|webp|avif|jpe?g|gif|woff2?|ttf|glsl|wgsl|frag|vert|glb|gltf|bin|obj|csv|txt|webm|mp4)$/;
export type PackageInfo = {
  formatVersion: 1 | 2;
  runtime: "react" | "dom";
  version: string;
  // Missing in V1/V2 archives written before runtime versioning existed.
  runtimeVersion: string;
  entry: string;
  source: string;
  imports: Record<string, string>;
};
export type Manifest = PackageInfo & { slug: string; content?: unknown; contentFile?: string };
export function validFile(name: string) {
  return (
    /^[\w./-]+$/.test(name) &&
    name.length <= 160 &&
    !name.includes("//") &&
    !name.startsWith("/") &&
    !name
      .split("/")
      .some(
        (part) =>
          part.startsWith(".") ||
          /^(node_modules|__proto__|prototype|constructor|con|aux|nul|prn|com[1-9]|lpt[1-9])(?:\.|$)/i.test(
            part,
          ) ||
          part.endsWith("."),
      )
  );
}
export function validateSize(js: string, css: string) {
  if (!js || js.length > 8000000 || css.length > 4000000) throw Error("PACKAGE_OUTPUT_SIZE");
}
export function readArchive(bytes: Uint8Array) {
  if (bytes.length > MAX_ZIP) throw Error("ZIP_SIZE");
  let size = 0;
  const names = new Set<string>();
  const entries = unzipSync(bytes, {
    filter(entry) {
      const n = entry.name;
      if (
        !validFile(n) ||
        names.has(n.toLowerCase()) ||
        names.size >= 256 ||
        (size += entry.originalSize) > MAX_UNPACKED ||
        (entry.compression !== 0 && entry.compression !== 8)
      )
        throw Error("ZIP_ENTRY " + n);
      names.add(n.toLowerCase());
      if (n.endsWith("/")) return false;
      if (!script.test(n) && !asset.test(n) && n !== "LICENSE") throw Error("ZIP_TYPE " + n);
      return true;
    },
  });
  function json(name: string) {
    if (!entries[name] || entries[name].length > 512 * 1024 || !name.endsWith(".json"))
      throw Error("ZIP_MANIFEST " + name);
    try {
      return JSON.parse(strFromU8(entries[name]).replace(/^\uFEFF/, ""));
    } catch {
      throw Error("ZIP_MANIFEST " + name);
    }
  }
  if (!entries.LICENSE || !strFromU8(entries.LICENSE).trim()) throw Error("ZIP_MISSING LICENSE");
  const raw = json("manifest.json");
  if (typeof raw?.slug !== "string" || raw.slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(raw.slug))
    throw Error("ZIP_MANIFEST slug");
  const formatVersion = raw.formatVersion ?? 1;
  if (formatVersion !== 1 && formatVersion !== 2) throw Error("ZIP_VERSION");
  const modern = formatVersion === 2;
  const runtime = modern ? raw.runtime : "react",
    version = modern ? raw.version : "1.0.0";
  if (runtime !== "react" && runtime !== "dom") throw Error("ZIP_MANIFEST runtime");
  if (typeof version !== "string" || !/^\d{1,6}\.\d{1,6}\.\d{1,6}(?:-[a-zA-Z0-9.-]{1,40})?$/.test(version))
    throw Error("ZIP_MANIFEST version");
  const runtimeVersion = raw.runtimeVersion ?? LEGACY_RUNTIME_VERSION;
  if (
    typeof runtimeVersion !== "string" ||
    !/^[a-z0-9][a-z0-9.-]{0,63}$/.test(runtimeVersion)
  )
    throw Error("ZIP_MANIFEST runtimeVersion");
  function file(name: unknown, field: string) {
    if (
      typeof name !== "string" ||
      !script.test(name) ||
      !Object.hasOwn(entries, name) ||
      !entries[name].length
    )
      throw Error("ZIP_MISSING " + field);
    return name;
  }
  const entry = file(modern ? raw.entry : "Demo.tsx", "entry");
  const source = file(modern ? (raw.source ?? entry) : "Component.tsx", "source");
  const imports: Record<string, string> = {};
  if (modern && raw.imports !== undefined) {
    if (!raw.imports || typeof raw.imports !== "object" || Array.isArray(raw.imports))
      throw Error("ZIP_MANIFEST imports");
    for (const [key, value] of Object.entries(raw.imports)) {
      if (
        !/^(?:@[\w-]+\/)?[a-zA-Z0-9][\w.-]*(?:\/[\w.-]+)*$/.test(key) ||
        runtimeModules.includes(key) ||
        Object.hasOwn(Object.prototype, key)
      )
        throw Error("ZIP_MANIFEST imports." + key);
      imports[key] = file(value, key);
    }
  }
  const contentFile = modern && typeof raw.content === "string" ? raw.content : undefined;
  const content = contentFile !== undefined ? json(contentFile) : raw.content;
  if (
    content !== undefined &&
    (!content ||
      typeof content !== "object" ||
      Array.isArray(content) ||
      !content.spec ||
      (content.spec.slug && content.spec.slug !== raw.slug))
  )
    throw Error("ZIP_MANIFEST content");
  const info: PackageInfo = { formatVersion, runtime, version, runtimeVersion, entry, source, imports };
  const manifest: Manifest = { ...info, slug: raw.slug, content, contentFile };
  return { manifest, entries, info };
}
