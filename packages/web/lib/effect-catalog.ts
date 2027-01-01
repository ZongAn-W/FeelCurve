import { searchTerms } from "@/content/effects/search-terms";
import { flagshipSlugs, upgradedSlugs } from "@/content/effects/recommendations";
import { guides } from "@/content/effects/guides";
import type { EffectModule, EffectSpec } from "@/content/effects/types";

export type EffectGroup = "all" | "buttons" | "text" | "feedback" | "layout" | "scroll";

export const effectGroups: {
  id: EffectGroup;
  label: { zh: string; en: string };
}[] = [
  { id: "all", label: { zh: "全部", en: "All effects" } },
  { id: "buttons", label: { zh: "按钮与开关", en: "Buttons & toggles" } },
  { id: "text", label: { zh: "文字与数字", en: "Text & numbers" } },
  { id: "feedback", label: { zh: "内容与反馈", en: "Content & feedback" } },
  { id: "layout", label: { zh: "卡片与布局", en: "Cards & layout" } },
  { id: "scroll", label: { zh: "滚动动效", en: "Scrolling" } },
];

export function getEffectGroup(spec: EffectSpec): Exclude<EffectGroup, "all"> {
  if (spec.category === "scroll") return "scroll";
  const tags = new Set(spec.tags.map((tag) => tag.toLowerCase()));

  if (["button", "toggle", "hold", "slider", "knob"].some((tag) => tags.has(tag))) {
    return "buttons";
  }
  if (spec.category === "text" || tags.has("text")) return "text";
  if (["skeleton", "list", "toast", "reaction", "timer", "chart"].some((tag) => tags.has(tag))) {
    return "feedback";
  }
  return "layout";
}

function matchesScenarioTerm(text: string, term: string) {
  if (!/^[a-z0-9]+$/.test(term)) return text.includes(term);
  return new RegExp(`(?:^|[^a-z0-9])${term}(?:s|es)?(?=$|[^a-z0-9])`).test(text);
}

function matchScore(spec: EffectSpec, terms: string[]) {
  const metadata = [
    spec.slug,
    spec.name.zh,
    spec.name.en,
    spec.tagline.zh,
    spec.tagline.en,
    spec.description.zh,
    spec.description.en,
    ...spec.tags,
    ...(spec.catalog?.search ?? searchTerms[spec.slug] ?? []),
  ]
    .join(" ")
    .toLowerCase();
  const scenarios = ((spec.catalog?.guide ?? guides[spec.slug])?.scenarios.flatMap(({ zh, en }) => [zh, en]) ?? [])
    .join(" ")
    .toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (metadata.includes(term)) score += 2;
    else if (matchesScenarioTerm(scenarios, term)) score += 1;
    else return -1;
  }
  return score;
}

export function filterEffectModules<T extends { spec: EffectSpec }>(
  modules: readonly T[],
  query: string,
  group: EffectGroup,
): T[] {
  const terms = query.toLowerCase()
    .split(/\s+|(?<=\p{Script=Han})(?=[a-z])|(?<=[a-z])(?=\p{Script=Han})/u)
    .filter(Boolean);

  const ranked = modules
    .map((module, index) => ({
      module,
      index,
      score: terms.length ? matchScore(module.spec, terms) : 0,
    }))
    .filter(({ module, score }) => (
      score >= 0 && (group === "all" || getEffectGroup(module.spec) === group)
    ));
  if (terms.length === 0) return ranked.map(({ module }) => module);
  return ranked
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ module }) => module);
}

export function readCatalogParams(params: Pick<URLSearchParams, "get">) {
  const category = params.get("category");
  const requested = params.get("sort");
  const sort = requested === "copies" ? "uses" : requested;
  return {
    query: params.get("q") ?? "",
    group: effectGroups.find(({ id }) => id === category)?.id ?? "all",
    sort: sort === "name" || sort === "recent" || sort === "uses" ? sort : "recommended",
  } as const;
}

// Keep the higher placement if an upgraded effect is later promoted to S.
const defaultPriority = [...new Set([...flagshipSlugs, ...upgradedSlugs])];

/**
 * Build the full recommended order for the effects currently on the site.
 * Saved slugs come first; new or missing effects fall back to the default
 * placement instead of disappearing from the list.
 */
export function resolveRecommendationOrder(
  modules: readonly { spec: { slug: string } }[],
  saved: readonly string[] = [],
): string[] {
  const known = new Set(modules.map(({ spec }) => spec.slug));
  const seen = new Set<string>();
  const order: string[] = [];
  const append = (slug: string) => {
    if (!known.has(slug) || seen.has(slug)) return;
    seen.add(slug);
    order.push(slug);
  };
  for (const slug of saved) append(slug);
  for (const slug of defaultPriority) append(slug);
  for (const { spec } of modules) append(spec.slug);
  return order;
}

export function getCatalogResults(
  modules: readonly EffectModule[],
  { query, group, sort }: ReturnType<typeof readCatalogParams>,
  locale: "zh" | "en",
  uses: Readonly<Record<string, number>> = {},
  savedRecommendationOrder: readonly string[] = [],
) {
  const matches = filterEffectModules(modules, query, group);
  // Keep keyword results aligned with global search, including ties.
  if (sort === "recommended" && !query.trim()) {
    const order = resolveRecommendationOrder(modules, savedRecommendationOrder);
    const ranks = new Map(order.map((slug, index) => [slug, index]));
    matches.sort((a, b) => (
      (ranks.get(a.spec.slug) ?? order.length) - (ranks.get(b.spec.slug) ?? order.length)
    ));
  }
  // New effects are appended to the registry. Specs have no publication date.
  if (sort === "recent") matches.reverse();
  if (sort === "uses") {
    // Stable sort keeps registry order on ties, including while counts load.
    matches.sort((a, b) => (uses[b.spec.slug] ?? 0) - (uses[a.spec.slug] ?? 0));
  }
  if (sort === "name") {
    const collator = new Intl.Collator(locale, { numeric: true });
    matches.sort((a, b) => collator.compare(a.spec.name[locale], b.spec.name[locale]));
  }
  return matches;
}
