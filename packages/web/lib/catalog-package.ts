import { draftSchema } from "../../api/src/catalog/schema";
import { zipSync, strToU8, strFromU8 } from "fflate";
import { API_ORIGIN } from "./auth";
import { adminFetch } from "./admin-api";
import { buildOptions, outputs } from "./package-build";
import { readArchive, MAX_ZIP, type Manifest, type PackageInfo } from "../../api/src/catalog/archive";
import type { Content } from "./catalog-runtime";
import { currentDemoRuntime } from "./demo-runtimes.generated";
export type Artifact = {
  js: string;
  css: string;
  zip: string;
  source: string;
  license: string;
  info: PackageInfo;
};
export function packageData(slug: string, id: string, admin?: boolean): Promise<Artifact>;
export function packageData(
  slug: string,
  id: string,
  admin: boolean,
  part: "demo",
): Promise<Pick<Artifact, "js" | "css">>;
export function packageData(
  slug: string,
  id: string,
  admin: boolean,
  part: "zip",
): Promise<Pick<Artifact, "zip">>;
export function packageData(
  slug: string,
  id: string,
  admin = false,
  part?: "demo" | "zip",
): Promise<Partial<Artifact>> {
  const path = "catalog/" + slug + "/package/" + id;
  if (admin) return adminFetch(path);
  return fetch(API_ORIGIN + "/api/effects/" + path + (part ? "?part=" + part : ""), {
    credentials: "omit",
    cache: "no-store",
  }).then((r) => {
    if (!r.ok) throw Error("PACKAGE_UNAVAILABLE");
    return r.json();
  });
}
export function download(bytes: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(bytes);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export async function downloadPackage(slug: string, id: string, admin = false) {
  const { zip } = await packageData(slug, id, admin, "zip");
  download(new Blob([Uint8Array.from(atob(zip), (c) => c.charCodeAt(0))]), slug + ".zip");
}

let compiler: Promise<void> | undefined;
export async function compile(file: File) {
  if (file.size > MAX_ZIP) throw Error("ZIP_SIZE");
  let bytes = new Uint8Array(await file.arrayBuffer());
  const original = readArchive(bytes);
  const entries = original.entries;
  // New V2 uploads pin the current runtime explicitly. Archives written
  // before runtime versioning has a field continue to resolve to legacy-1.
  if (
    original.info.formatVersion === 2 &&
    !Object.hasOwn(JSON.parse(strFromU8(entries["manifest.json"])), "runtimeVersion")
  ) {
    const raw = JSON.parse(strFromU8(entries["manifest.json"]));
    raw.runtimeVersion = currentDemoRuntime;
    entries["manifest.json"] = strToU8(JSON.stringify(raw, null, 2));
    bytes = zipSync(entries, { level: 6 });
  }
  const { manifest } = readArchive(bytes);
  if (manifest.content) {
    const content = draftSchema.safeParse({ ...manifest.content, packageId: null });
    if (!content.success)
      throw Error(
        "INVALID_CONTENT " +
          content.error.issues
            .slice(0, 4)
            .map((i) => i.path.join("."))
            .join(", "),
      );
    manifest.content = content.data;
  }
  const esbuild = await import("esbuild-wasm");
  await (compiler ??= esbuild
    .initialize({ wasmURL: "/demo-runtime/esbuild.wasm", worker: true })
    .catch((e) => {
      compiler = undefined;
      throw e;
    }));
  const result = await esbuild.build(buildOptions(entries, manifest));
  const compiled = outputs(result.outputFiles);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 16384) binary += String.fromCharCode(...bytes.slice(i, i + 16384));
  return {
    manifest: manifest as Manifest & { content?: Content },
    upload: { zip: btoa(binary), ...compiled },
  };
}

// Produce a portable snapshot without server IDs. Never change the immutable uploaded ZIP.
export function editableBytes(bytes: Uint8Array, content: Content) {
  const { entries, manifest, info } = readArchive(bytes);
  const file = manifest.contentFile ?? "content.json";
  const files = Object.keys(entries).filter((name) => !["manifest.json", "LICENSE", file].includes(name));
  if (!manifest.contentFile && entries[file]) throw Error("ZIP_MANIFEST content.json");
  entries["manifest.json"] = strToU8(
    JSON.stringify({ ...info, formatVersion: 2, slug: manifest.slug, content: file, files }, null, 2),
  );
  entries[file] = strToU8(JSON.stringify({ ...content, packageId: null }, null, content.promptData ? 0 : 2));
  const next = zipSync(entries);
  readArchive(next);
  return next;
}
export async function downloadEditable(slug: string, id: string, content: Content) {
  const { zip } = await packageData(slug, id, true);
  const data = editableBytes(
    Uint8Array.from(atob(zip), (c) => c.charCodeAt(0)),
    content,
  );
  download(new Blob([new Uint8Array(data)]), slug + "-editable.zip");
}
