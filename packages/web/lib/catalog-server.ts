import { cache } from "react";
import { runtimeModules, type Snapshot } from "./catalog-runtime";
import type { Artifact } from "./catalog-package";

const origin = (
  process.env.CATALOG_API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:3001"
).replace(/\/+$/, "");
let last: Snapshot | undefined;
export const catalogSnapshot = cache(async (): Promise<Snapshot> => {
  // CLI exports and unit tests run offline unless an API is explicitly configured.
  if (!process.env.NEXT_RUNTIME && !process.env.CATALOG_API_ORIGIN) return { initialized: false };
  try {
    const res = await fetch(origin + "/api/effects/catalog", {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw Error("Catalog " + res.status);
    const data: Snapshot = await res.json();
    if (data.initialized && Array.isArray(data.items)) last = data;
    else if (data.initialized !== false) throw Error("Invalid catalog response");
  } catch (error) {
    if (!last && process.env.CATALOG_API_ORIGIN) throw error;
  }
  return last ?? { initialized: false };
});
export const serverModules = cache(async () => runtimeModules(await catalogSnapshot()));
export async function getArtifact(slug: string, id: string): Promise<Pick<Artifact, "source" | "license" | "info">> {
  const res = await fetch(origin + "/api/effects/catalog/" + slug + "/package/" + id + "?part=source", {
    cache: "no-store",
  });
  if (!res.ok) throw Error("Package unavailable");
  return res.json();
}
