import { adminEffects } from "./admin-effects";

/** Omit all-matches queries and keep an empty result distinct from no filter. */
export function matchingEffectSlugs(query: string, group: string, effects=adminEffects) {
  const term = query.trim().toLowerCase();
  if (!term && group === "all") return undefined;
  const matches = effects.filter((effect) => {
    if (group !== "all" && effect.group !== group) return false;
    return !term || [effect.slug, effect.name.zh, effect.name.en, effect.tagline.zh, effect.tagline.en]
      .some((text) => text.toLowerCase().includes(term));
  });
  if (matches.length === effects.length) return undefined;
  return matches.length ? matches.map((effect) => effect.slug).join(",") : "none";
}

export function effectReportHref(href: string, source: string) {
  return source === "web" || source === "mcp" ? href + (href.includes("?") ? "&" : "?") + "source=" + source : href;
}
