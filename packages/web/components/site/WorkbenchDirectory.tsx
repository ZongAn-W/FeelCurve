"use client";

import { memo, useLayoutEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import { useEffects } from "./useEffects";
import { getCatalogResults, readCatalogParams } from "@/lib/effect-catalog";
import { useUsageCounts } from "@/lib/prompt-copies";
import { useRecommendationOrder } from "@/lib/effect-recommendations";
import { CatalogControls, type CatalogChanges } from "./CatalogControls";
import { getSearchContext, registerWorkbench, takeCatalog, type CatalogFilters } from "./catalogNavigation";
import { useLibraryLayout } from "./useLibraryLayout";
import styles from "./EffectLibrary.module.css";

// Keep catalog updates independent of the demo and its parameter URL.
export const WorkbenchDirectory = memo(function WorkbenchDirectory({ slug }: { slug: string }) {
  const liveModules=useEffects();
  const { locale } = useLocale();
  const [filters, setFilters] = useState<CatalogFilters>({ group: "all", query: "", sort: "recommended" });
  const { counts } = useUsageCounts();
  const recommendationOrder = useRecommendationOrder();
  const results = getCatalogResults(liveModules, filters, locale, counts, recommendationOrder);
  const searchRef = useRef<HTMLInputElement>(null);
  const { listRef, prepareCategoryChange } = useLibraryLayout(locale, filters.group, "workbench");

  useLayoutEffect(() => {
    const previous = takeCatalog(slug);
    if (previous) setFilters(previous);
  }, [slug]);

  useLayoutEffect(() => {
    const list = listRef.current;
    return registerWorkbench(() => {
      const directory = list?.querySelector<HTMLElement>("[data-effect-directory]");
      if (!directory?.clientHeight) return { slug, filters };
      const current = directory.querySelector<HTMLElement>('[aria-current="page"]');
      const top = directory.scrollTop;
      if (current && current.offsetTop + current.offsetHeight > top &&
          current.offsetTop < top + directory.clientHeight) return { slug, filters };

      // Browsing another section need not change the demo. Follow the
      // middle name if the current component has scrolled out of view.
      const first = directory.firstElementChild as HTMLElement;
      const index = Math.floor((top + directory.clientHeight / 2 - first.offsetTop) / first.offsetHeight);
      const target = directory.children[index] as HTMLElement | undefined;
      return { slug: target?.dataset.directoryLink ?? slug, filters };
    });
  }, [slug, filters, listRef]);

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
      className={`${styles.list} ${styles.sidebarList} ${styles.workbenchDirectory}`}
      data-library-layout="sidebar"
      data-workbench-directory=""
    >
      <CatalogControls
        results={results}
        searchContext={getSearchContext(filters, results.length)}
        searchRef={searchRef}
        update={update}
        currentSlug={slug}
        className={styles.sidebarControls}
      />
    </div>
  );
});
