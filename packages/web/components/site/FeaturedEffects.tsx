"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore, type ComponentProps } from "react";
import { useLocale } from "@/components/providers/Providers";
import dynamic from "next/dynamic";
import type { EffectModule } from "@/content/effects/types";
import { Frame } from "./UploadedDemo";
import { featuredModules as defaults } from "@/content/effects/featured";
import { useCatalog } from "@/components/providers/CatalogProvider";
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
  const { featured,modules }=useCatalog();
  const count = modules.length;
  const featuredModules = useMemo(()=>(featured??defaults.map(m=>m.spec.slug)).flatMap(slug=>{
    const item=modules.find(m=>m.spec.slug===slug);
    if(!item)return [];
    const id=item.spec.catalog?.packageId??item.spec.previewPackage;
    // Only load the full registry for a non-default, built-in pick.
    const Demo = id?function Package(props:ComponentProps<EffectModule["Demo"]>){
      return <Frame {...props} slug={slug} id={id!} admin={false}/>;
    }:defaults.find(m=>m.spec.slug===slug)?.Demo??dynamic<ComponentProps<EffectModule["Demo"]>>(
      ()=>import("@/content/effects/registry").then(m=>m.getEffectModule(slug)!.Demo));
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
