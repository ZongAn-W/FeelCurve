"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useLocale } from "@/components/providers/Providers";
import { featuredModules } from "@/content/effects/featured";
import { livePromptModules } from "@/content/effects/prompt-modules";
import { EffectGrid } from "./EffectGrid";
import { MagneticLink } from "./MagneticLink";
import { useUsageCounts } from "@/lib/prompt-copies";
import styles from "./EffectLibrary.module.css";

const phone = "(max-width: 560px)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(phone);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function FeaturedEffects() {
  const { t, locale } = useLocale();
  const compact = useSyncExternalStore(subscribe, () => window.matchMedia(phone).matches, () => true);
  const count = livePromptModules.length;
  const { counts, mcp } = useUsageCounts();

  return (
    <section id="effects" className={styles.library} aria-labelledby="featured-title">
      <div className="shell">
        <div className={styles.headingRow}>
          <h2 id="featured-title">{t.effects.featured}</h2>
          <Link href="/effects" className={styles.allLink}>
            {locale === "zh" ? `查看全部 ${count} 个效果` : `View all ${count} effects`}
            <span aria-hidden>↗</span>
          </Link>
        </div>
        <div className={styles.featured}>
          <EffectGrid modules={compact ? featuredModules.slice(0, 4) : featuredModules} counts={counts} mcp={mcp} />
        </div>
        <div className={styles.endRow}>
          <MagneticLink href="/effects">{t.effects.browseAll}</MagneticLink>
        </div>
      </div>
    </section>
  );
}
