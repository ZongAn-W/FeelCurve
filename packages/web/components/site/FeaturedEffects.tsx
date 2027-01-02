"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { useLocale } from "@/components/providers/Providers";
import { featuredModules as defaults } from "@/content/effects/featured";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { EffectGrid } from "./EffectGrid";
import { MagneticLink } from "./MagneticLink";
import { withDemo } from "./useEffects";
import { featuredDemoSource } from "@/lib/featured-preview";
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
  const { featured,modules }=useCatalog();
  const count = modules.length;
  const featuredModules = useMemo(()=>(featured??defaults.map(m=>m.spec.slug)).flatMap(slug=>{
    const item=modules.find(m=>m.spec.slug===slug);
    if(!item)return [];
    const builtin=defaults.find(m=>m.spec.slug===slug);
    const id=item.spec.catalog?.packageId??item.spec.previewPackage;
    const source=featuredDemoSource(item.spec.codeSource,id,Boolean(builtin));
    // Official cards keep their statically imported demo. A user package,
    // including one that replaces an official slug, stays in the sandbox.
    const Demo=source==="static"?builtin!.Demo:withDemo(item).Demo;
    return [{...item,Demo}];
  }),[modules,featured]);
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
