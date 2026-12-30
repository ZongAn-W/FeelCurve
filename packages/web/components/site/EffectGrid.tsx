"use client";

import { useRef, type Ref } from "react";
import { useLocale } from "@/components/providers/Providers";
import type { EffectModule } from "@/content/effects/types";
import type { CatalogFilters } from "./catalogNavigation";
import { EffectCard } from "./EffectCard";
import styles from "./EffectLibrary.module.css";

export type SearchContext = {
  resultCount: number;
  filters: CatalogFilters;
  method?: "query" | "category" | "filter" | "sort";
};

export function EffectGrid({ modules, counts, mcp, searchContext, gridRef }: {
  gridRef?: Ref<HTMLDivElement>;
  modules: readonly EffectModule[];
  mcp?: Readonly<Record<string, number>>;
  counts?: Readonly<Record<string, number>>;
  searchContext?: SearchContext;
}) {
  const { locale, t } = useLocale();
  const playedRef = useRef(new Set<string>());
  const content = { open: t.effects.tune, replay: t.effects.replay };

  return (
    <div ref={gridRef} className={styles.grid}>
      {modules.map((module, index) => (
        <EffectCard
          key={module.spec.slug}
          module={module}
          count={counts?.[module.spec.slug]}
          mcp={mcp?.[module.spec.slug]}
          locale={locale}
          content={content}
          playedRef={playedRef}
          position={index + 1}
          deferDemo={!!searchContext && index >= 8}
          searchContext={searchContext}
        />
      ))}
    </div>
  );
}
