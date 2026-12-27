"use client";

import { useRef } from "react";
import { useLocale } from "@/components/providers/Providers";
import type { EffectModule } from "@/content/effects/types";
import { EffectCard } from "./EffectCard";
import styles from "./EffectLibrary.module.css";

export function EffectGrid({ modules, counts }: {
  modules: readonly EffectModule[];
  counts?: Readonly<Record<string, number>>;
}) {
  const { locale, t } = useLocale();
  const playedRef = useRef(new Set<string>());
  const content = { open: t.effects.tune, replay: t.effects.replay };

  return (
    <div className={styles.grid}>
      {modules.map((module) => (
        <EffectCard
          key={module.spec.slug}
          module={module}
          count={counts?.[module.spec.slug]}
          locale={locale}
          content={content}
          playedRef={playedRef}
        />
      ))}
    </div>
  );
}
