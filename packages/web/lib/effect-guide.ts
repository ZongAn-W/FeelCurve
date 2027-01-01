import { guides } from "@/content/effects/guides";
import { livePromptModules } from "@/content/effects/prompt-modules";

const indexes = new WeakMap<
  typeof livePromptModules,
  Map<string, (typeof livePromptModules)[number]["spec"]>
>();
export function effectGuide(slug: string, modules = livePromptModules) {
  const live = indexes.get(modules) ?? new Map(modules.map(({ spec }) => [spec.slug, spec]));
  indexes.set(modules, live);
  const spec = live.get(slug);
  if (!spec) throw new Error("Unknown live effect " + slug);
  const guide = spec.catalog?.guide ?? guides[slug];
  const param = spec.params.find((p) => p.key === guide?.param);
  if (!guide || param?.kind !== "number") throw new Error("Invalid guide for " + slug);
  const seen = new Set([slug]);
  const related = guide.related
    .filter((r) => live.has(r.slug))
    .map(({ slug: target, reason }) => {
      const destination = live.get(target);
      if (!destination || seen.has(target)) throw new Error("Invalid recommendation " + target);
      seen.add(target);
      return { slug: target, name: destination.name, reason };
    });
  if (related.length > 3 || (modules === livePromptModules && related.length < 2))
    throw new Error("Check recommendations for " + slug);
  return { ...guide, param, related };
}

export type PageGuide = ReturnType<typeof effectGuide>;
