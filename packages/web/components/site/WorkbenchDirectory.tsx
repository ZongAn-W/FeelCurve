"use client";

import { memo, useLayoutEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import { liveModules } from "@/content/effects/registry";
import { getCatalogResults, readCatalogParams } from "@/lib/effect-catalog";
import { useUsageCounts } from "@/lib/prompt-copies";
import { CatalogControls, type CatalogChanges } from "./CatalogControls";
import { getSearchContext, takeCatalog, type CatalogFilters } from "./catalogNavigation";
import { useLibraryLayout } from "./useLibraryLayout";
import styles from "./EffectLibrary.module.css";

// Keep catalog updates independent of the demo and its parameter URL.
export const WorkbenchDirectory = memo(function WorkbenchDirectory({ slug }: { slug: string }) {
  const { locale } = useLocale();
  const [filters, setFilters] = useState<CatalogFilters>({ group: "all", query: "", sort: "recommended" });
  const { counts } = useUsageCounts();
  const results = getCatalogResults(liveModules, filters, locale, counts);
  const searchRef = useRef<HTMLInputElement>(null);
  const { listRef, prepareCategoryChange } = useLibraryLayout(locale, filters.group, "workbench");

  useLayoutEffect(() => {
    const previous = takeCatalog(slug);
    if (previous) setFilters(previous);
  }, [slug]);

  function update(changes: CatalogChanges) {
    const next = readCatalogParams(new URLSearchParams({
      q: changes.q ?? filters.query,
      category: changes.category ?? filters.group,
      sort: changes.sort ?? filters.sort,
    }));
    if (next.group !== filters.group) prepareCategoryChange();
    setFilters(next);
  }

  return (
    <div
      ref={listRef}
      className={`${styles.list} ${styles.workbenchDirectory}`}
      data-library-layout="sidebar"
      data-workbench-directory=""
    >
      <CatalogControls
        results={results}
        searchContext={getSearchContext(filters, results.length)}
        searchRef={searchRef}
        update={update}
        currentSlug={slug}
      />
    </div>
  );
});
