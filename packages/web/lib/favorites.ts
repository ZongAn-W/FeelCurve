import type { EffectModule } from "@/content/effects/types";
import {
  effectGroups,
  filterEffectModules,
  getEffectGroup,
  type EffectGroup,
} from "./effect-catalog";
import type { Locale } from "./i18n";

export type SavedReactionList = "favorites" | "likes";
export type SavedSort = "recent" | "name" | "category";

export function getSavedResults(
  modules: readonly EffectModule[],
  filters: { query: string; group: EffectGroup; sort: SavedSort },
  locale: Locale,
): EffectModule[] {
  const matches = filterEffectModules(modules, filters.query, filters.group);
  if (filters.sort === "recent") return matches;

  const collator = new Intl.Collator(locale, { numeric: true });
  const groupOrder = new Map(
    effectGroups.map(({ id }, index) => [id, index]),
  );
  matches.sort((a, b) => {
    if (filters.sort === "category") {
      const difference =
        (groupOrder.get(getEffectGroup(a.spec)) ?? 0) -
        (groupOrder.get(getEffectGroup(b.spec)) ?? 0);
      if (difference !== 0) return difference;
    }
    return collator.compare(a.spec.name[locale], b.spec.name[locale]);
  });
  return matches;
}
