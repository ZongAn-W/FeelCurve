"use client";

import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { useLocale } from "@/components/providers/Providers";
import { useEffects } from "./useEffects";
import {
  getCatalogResults,
  readCatalogParams,
} from "@/lib/effect-catalog";
import { useUsageCounts } from "@/lib/prompt-copies";
import { useRecommendationOrder } from "@/lib/effect-recommendations";
import { CatalogControls, catalogCopy, type CatalogChanges } from "./CatalogControls";
import { EffectGrid } from "./EffectGrid";
import { getSearchContext } from "./catalogNavigation";
import { useLibraryLayout, useLibraryReturn } from "./useLibraryLayout";
import styles from "./EffectLibrary.module.css";

export function EffectLibrary() {
  const liveModules=useEffects();
  const { locale, t } = useLocale();
  const content = catalogCopy[locale];
  const filters = readCatalogParams(useSearchParams());
  const { group } = filters;
  const { counts, mcp } = useUsageCounts();
  const recommendationOrder = useRecommendationOrder();
  const results = getCatalogResults(liveModules, filters, locale, counts, recommendationOrder);
  const total = results.length;
  const searchContext = getSearchContext(filters, total);
  const searchRef = useRef<HTMLInputElement>(null);
  const { listRef, gridRef, showFirstResult, prepareCategoryChange } = useLibraryLayout(locale, group);
  useLibraryReturn(listRef, gridRef, filters);

  function update(changes: CatalogChanges) {
    const url = new URL(window.location.href);
    url.searchParams.delete("batches"); // Retire pagination from older shared links.
    showFirstResult();
    if (changes.category !== undefined && (changes.category || "all") !== group) prepareCategoryChange();
    for (const [key, value] of Object.entries(changes)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (changes.sort !== undefined) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }

  function clearFilters() {
    update({ q: "", category: "" });
    searchRef.current?.focus();
  }

  return (
    <section
      id="effects"
      className={styles.library}
      aria-labelledby="effects-title"
    >
      <div className="shell">
        <div className={styles.headingRow}>
          <div>
            <h1 id="effects-title">{t.effects.label}</h1>
            <p className={styles.description}>{content.description}</p>
          </div>
          <p
            className={styles.resultCount}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {locale === "zh"
              ? `共 ${total} 个效果`
              : `${total} ${total === 1 ? "effect" : "effects"}`}
          </p>
        </div>

        <div ref={listRef} className={styles.list} data-library-layout="row">
          <CatalogControls
            results={results}
            searchContext={searchContext}
            searchRef={searchRef}
            gridRef={gridRef}
            update={update}
          />

          <div id="effect-results" className={styles.results}>
            {total > 0 ? (
              <EffectGrid
                gridRef={gridRef}
                modules={results}
                counts={counts}
                mcp={mcp}
                searchContext={searchContext}
              />
            ) : (
              <div className={styles.empty}>
                <h2>{content.emptyTitle}</h2>
                <p>{content.emptyDescription}</p>
                <button type="button" onClick={clearFilters}>
                  {content.clearFilters}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
