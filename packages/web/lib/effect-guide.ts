import { guides } from "@/content/effects/guides";
import { livePromptModules } from "@/content/effects/prompt-modules";

const live = new Map(livePromptModules.map(({ spec }) => [spec.slug, spec]));

export function effectGuide(slug: string) {
  const spec = live.get(slug);
  if (!spec) throw new Error("Unknown live effect " + slug);
  const guide = guides[slug];
  const param = spec.params.find(p => p.key === guide?.param);
  if (!guide || param?.kind !== "number") throw new Error("Invalid guide for " + slug);
  const seen = new Set([slug]);
  const related = guide.related.map(({ slug: target, reason }) => {
    const destination = live.get(target);
    if (!destination || seen.has(target)) throw new Error("Invalid recommendation " + target);
    seen.add(target);
    return { slug: target, name: destination.name, reason };
  });
  if (related.length < 2 || related.length > 3) throw new Error("Check recommendations for " + slug);
  return { ...guide, param, related };
}

export type PageGuide = ReturnType<typeof effectGuide>;
