import { useMemo } from "react";
import { getEffectGroup } from "@/lib/effect-catalog";
import { useCatalog } from "../providers/CatalogProvider";

export function useAdminEffects() {
  const { modules } = useCatalog();
  return useMemo(() => {
    const adminEffects = modules.map(({ spec }) => ({
      slug: spec.slug,
      group: getEffectGroup(spec),
      name: spec.name,
      tagline: spec.tagline,
    }));
    const adminEffectBySlug = Object.fromEntries(adminEffects.map((item) => [item.slug, item]));
    return {
      adminEffects,
      adminEffectBySlug,
      livePromptModules: modules,
      adminEffectName: (slug: string, locale: "zh" | "en") => adminEffectBySlug[slug]?.name[locale] ?? slug,
    };
  }, [modules]);
}
