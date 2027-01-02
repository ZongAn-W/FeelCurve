import { cache } from "react";
import { isDeepStrictEqual } from "node:util";
import { livePromptModules } from "@/content/effects/prompt-modules";
import { guides } from "@/content/effects/guides";
import { searchTerms } from "@/content/effects/search-terms";
import { runtimeModules, type Snapshot } from "./catalog-runtime";
import { installedOfficialContent } from "@/content/effects/official-installed.generated";
import type { Artifact } from "./catalog-package";

const origin = (
  process.env.CATALOG_API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:3001"
).replace(/\/+$/, "");
const SNAPSHOT_STALE_MS = 60_000;
let last: Snapshot | undefined;
let lastAt = 0;
export const catalogSnapshot = cache(async (): Promise<Snapshot> => {
  // CLI exports and unit tests run offline unless an API is explicitly configured.
  if (!process.env.NEXT_RUNTIME && !process.env.CATALOG_API_ORIGIN) return { initialized: false };
  try {
    const res = await fetch(origin + "/api/effects/catalog", {
      // Cache the shared catalog response across requests. Official build-time
      // metadata is already local; this cache is only needed when an operator
      // publishes an uploaded replacement or edits maintenance data.
      next: { revalidate: 60, tags: ["catalog"] },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw Error("Catalog " + res.status);
    const data: Snapshot = await res.json();
    if (data.initialized && Array.isArray(data.items)) {
      last = data;
      lastAt = Date.now();
    } else if (data.initialized !== false) throw Error("Invalid catalog response");
  } catch {
    // Official pages must remain buildable and servable without the API or a
    // private repository. The bundled official snapshot is the fallback.
  }
  return last && Date.now() - lastAt <= SNAPSHOT_STALE_MS ? last : { initialized: false };
});
export const serverModules = cache(async () => runtimeModules(await catalogSnapshot()));
export async function getArtifact(
  slug: string,
  id: string,
): Promise<Pick<Artifact, "source" | "license" | "info">> {
  // Artifacts are immutable per package id and referenced by the cached
  // catalog snapshot. Keeping this fetch cacheable lets on-demand user pages
  // use the same ISR path as official pages; a replaced package has a new id
  // and the catalog tag invalidates this entry after publish.
  const res = await fetch(origin + "/api/effects/catalog/" + slug + "/package/" + id + "?part=source", {
    next: { revalidate: 300, tags: ["catalog"] },
  });
  if (!res.ok) throw Error("Package unavailable");
  return res.json();
}

// Avoid sending hundreds of prompt variants through the shared client layout.
// Only reuse built-in listing fields when identical. Detail and MCP use full packages.
const original = new Map(
  [...livePromptModules.map(({ spec }) => [spec.slug, spec] as const), ...installedOfficialContent.map(({ spec }) => [spec.slug, spec] as const)],
);
const compacted = new WeakMap<Snapshot, Snapshot>();
export const listingSnapshot = cache(async (): Promise<Snapshot> => {
  const data = await catalogSnapshot();
  if (!data.initialized) return data;
  const cached = compacted.get(data);
  if (cached) return cached;
  const result: Snapshot = {
    ...data,
    items: data.items.map((item) => {
      const base = original.get(item.slug),
        next = item.content;
      if (!base || !next?.packageId) return item;
      if (!livePromptModules.some((module) => module.spec.slug === item.slug)) return item;
      const { sourcePath: _, extraRows: __, ...rest } = base;
      const { sourcePath: ___, ...fields } = next.spec;
      if (
        !isDeepStrictEqual(rest, fields) ||
        !isDeepStrictEqual(searchTerms[item.slug], next.search) ||
        !isDeepStrictEqual(guides[item.slug]?.scenarios, next.guide.scenarios)
      )
        return item;
      return { slug: item.slug, content: null, previewPackage: next.packageId };
    }),
  };
  compacted.set(data, result);
  return result;
});
