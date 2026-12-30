import type { readCatalogParams } from "@/lib/effect-catalog";

export type CatalogFilters = ReturnType<typeof readCatalogParams>;

// Pass filters to the next workbench without adding them to share links.
type LibraryPosition = { slug: string; filters: CatalogFilters };
let pending: LibraryPosition | undefined;

export function rememberCatalog(slug: string, filters: CatalogFilters) {
  pending = { slug, filters };
  if (window.location.pathname === "/effects") {
    // Mark the originating entry so Back is distinguishable from a
    // deliberate visit to another category through a footer link.
    history.replaceState({
      ...history.state,
      effectDirectory: { slug, y: window.scrollY, width: window.innerWidth },
    }, "");
  }
}

export function takeCatalog(slug: string) {
  const filters = pending?.slug === slug ? pending.filters : undefined;
  pending = undefined;
  return filters;
}

let workbench: (() => LibraryPosition) | undefined;
let returning: LibraryPosition | undefined;

// Only a navigation from the workbench should reposition the library. A
// later visit from the home page must not pick up a stale selection.
export function registerWorkbench(position: () => LibraryPosition) {
  workbench = position;
  return () => {
    if (workbench !== position) return;
    // On browser Back the URL has already changed when React unmounts
    // the workbench, before a component's popstate listener can run.
    if (window.location.pathname === "/effects" && history.state?.effectDirectory && !returning) {
      returning = position();
    }
    workbench = undefined;
  };
}

export function prepareLibraryReturn() {
  returning = workbench?.();
}

export function takeLibraryReturn() {
  const position = returning;
  returning = undefined;
  return position;
}

export type LibraryVisit = LibraryPosition & {
  viewport: { y: number; width: number; sidebar: boolean; offset: number };
};
export type LibraryReturn = LibraryPosition & { viewport?: LibraryVisit["viewport"] };

// One bookmark per tab, including navigations that load a new document.
const visitKey = "fc-library-visit";
let lastVisit: LibraryVisit | undefined;

export function saveLibraryVisit(visit: LibraryVisit) {
  lastVisit = visit;
  try {
    window.sessionStorage.setItem(visitKey, JSON.stringify(visit));
  } catch {
    // Client-side navigation still works when storage is disabled.
  }
}

export function takeLibraryVisit() {
  const memory = lastVisit;
  lastVisit = undefined;
  try {
    const stored = window.sessionStorage.getItem(visitKey);
    window.sessionStorage.removeItem(visitKey);
    if (memory || !stored) return memory;
    const visit: LibraryVisit = JSON.parse(stored);
    const view = visit?.viewport;
    if (typeof visit?.slug === "string" && typeof view?.sidebar === "boolean" &&
        Number.isFinite(view.y) && Number.isFinite(view.width) && Number.isFinite(view.offset) &&
        typeof visit.filters?.query === "string" && typeof visit.filters.group === "string" &&
        typeof visit.filters.sort === "string") return visit;
  } catch {
    return memory;
  }
}

export function getSearchContext(filters: CatalogFilters, resultCount: number) {
  const { query, group, sort } = filters;
  const method = query.trim() ? "query"
    : group !== "all" ? "category"
    : sort !== "recommended" ? "sort"
    : undefined;
  return { filters, resultCount, method } as const;
}
