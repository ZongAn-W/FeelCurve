import type { readCatalogParams } from "@/lib/effect-catalog";

export type CatalogFilters = ReturnType<typeof readCatalogParams>;

// Pass filters to the next workbench in this tab without adding private
// search terms to share links or persisting them in browser storage.
let pending: { slug: string; filters: CatalogFilters } | undefined;

export function rememberCatalog(slug: string, filters: CatalogFilters) {
  pending = { slug, filters };
}

export function takeCatalog(slug: string) {
  const filters = pending?.slug === slug ? pending.filters : undefined;
  pending = undefined;
  return filters;
}

export function getSearchContext(filters: CatalogFilters, resultCount: number) {
  const { query, group, sort } = filters;
  const method = query.trim() ? "query"
    : group !== "all" ? "category"
    : sort !== "recommended" ? "sort"
    : undefined;
  return { filters, resultCount, method } as const;
}
