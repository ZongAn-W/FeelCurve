import { searchTerms } from "@/content/effects/search-terms";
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

export function filterEffectModules<T extends { spec: EffectSpec }>(
  modules: readonly T[],
  query: string,
  group: EffectGroup,
): T[] {
  const terms = query.toLowerCase()
    .split(/\s+|(?<=\p{Script=Han})(?=[a-z])|(?<=[a-z])(?=\p{Script=Han})/u)
    .filter(Boolean);

  return modules.filter(({ spec }) => {
    if (group !== "all" && getEffectGroup(spec) !== group) return false;
    if (terms.length === 0) return true;

    const text = [
      spec.slug,
      spec.name.zh,
      spec.name.en,
      spec.tagline.zh,
      spec.tagline.en,
      spec.description.zh,
      spec.description.en,
      ...spec.tags,
      ...(searchTerms[spec.slug] ?? []),
    ]
      .join(" ")
      .toLowerCase();

    return terms.every((term) => text.includes(term));
  });
}

/** Four-column desktop grid: 3 rows initially, then 5 more rows per click. */
export const initialBatchSize = 12;
export const loadMoreBatchSize = 20;

export function readCatalogParams(params: Pick<URLSearchParams, "get">) {
  const category = params.get("category");
  const requested = params.get("sort");
  const sort = requested === "copies" ? "uses" : requested;
  const batches = Number(params.get("batches"));
  return {
    query: params.get("q") ?? "",
    group: effectGroups.find(({ id }) => id === category)?.id ?? "all",
    sort: sort === "name" || sort === "recent" || sort === "uses" ? sort : "recommended",
    batches: Number.isSafeInteger(batches) && batches > 0 ? batches : 1,
  } as const;
}

export function getCatalogResults(
  modules: readonly EffectModule[],
  { query, group, sort, batches }: ReturnType<typeof readCatalogParams>,
  locale: "zh" | "en",
  uses: Readonly<Record<string, number>> = {},
) {
  const matches = filterEffectModules(modules, query, group);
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
  const visibleCount =
    batches === 1
      ? initialBatchSize
      : initialBatchSize + (batches - 1) * loadMoreBatchSize;
  return { visible: matches.slice(0, visibleCount), total: matches.length };
}
