import { installedOfficialContent } from "./official-installed.generated";

/**
 * Snapshot packages kept for local verification only. They stay in the
 * reviewed snapshot and generated loaders, but do not enter public catalogs,
 * seed data, sitemap routes, or generated detail pages unless explicitly
 * enabled for a local build.
 */
export const LOCAL_ONLY_OFFICIAL_SLUGS = ["native-switch", "react-switch"] as const;
const localOnly = new Set<string>(LOCAL_ONLY_OFFICIAL_SLUGS);

export function includeLocalOfficialSamples() {
  return process.env.NEXT_PUBLIC_INCLUDE_OFFICIAL_SAMPLES === "1";
}

export function isPublicOfficialSlug(slug: string) {
  return includeLocalOfficialSamples() || !localOnly.has(slug);
}

export const publicInstalledOfficialContent = installedOfficialContent.filter(({ spec }) =>
  isPublicOfficialSlug(spec.slug),
);
