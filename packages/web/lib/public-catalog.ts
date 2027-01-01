import { effectPresets, type EffectPreset } from "@/content/effects/presets";
import { livePromptModules } from "@/content/effects/prompt-modules";
import { searchTerms } from "@/content/effects/search-terms";
import {
  PROMPT_STACKS, VARIANTS, type EffectSpec, type Locale, type Localized, type ParamDef,
} from "@/content/effects/types";
import { effectGroups, getEffectGroup } from "./effect-catalog";
import { effectResourcePath } from "./effect-export";
import { effectGuide } from "./effect-guide";
import { SITE_URL } from "./site-info";

type GroupId = ReturnType<typeof getEffectGroup>;
export type CatalogEntry = Pick<EffectSpec, "slug" | "name" | "tagline" | "category" | "tags"> & {
  group: GroupId;
  searchTerms: readonly string[];
  scenario: Localized;
  params: ParamDef[];
  presets: EffectPreset[];
  relatedSlugs: string[];
  verification: Pick<EffectSpec["verified"], "status">;
  links: { preview: string; spec: string; prompt: string };
};

export type PublicCatalog = {
  schemaVersion: 1;
  siteUrl: string;
  count: number;
  locales: Locale[];
  promptStacks: typeof PROMPT_STACKS;
  variants: typeof VARIANTS;
  groups: { id: GroupId; label: Localized }[];
  effects: CatalogEntry[];
};

function publicParam(def: ParamDef): ParamDef {
  const { key, label } = def;
  if (def.kind === "boolean") return { key, label, kind: def.kind, default: def.default };
  const { min, max, step, unit } = def;
  return { key, label, kind: def.kind, default: def.default, min, max, step, unit };
}

export function publicCatalog(modules = livePromptModules): PublicCatalog {
  const groups = effectGroups.flatMap(({ id, label }) => id === "all" ? [] : [{ id, label }]);
  const seen = new Set<string>();
  const effects = modules.map(({ spec }): CatalogEntry => {
    const { slug, name, tagline, category, tags } = spec;
    const group = getEffectGroup(spec);
    if (seen.has(slug) || !groups.some(g => g.id === group) || !(spec.catalog?.search ?? searchTerms[slug])?.length) {
      throw new Error("Invalid catalog entry " + slug);
    }
    seen.add(slug);
    const guide = effectGuide(slug,modules);
    return {
      slug, name, tagline, category, group, tags,
      searchTerms: spec.catalog?.search ?? searchTerms[slug],
      scenario: guide.scenarios[0],
      params: spec.params.map(publicParam),
      presets: effectPresets(spec),
      relatedSlugs: guide.related.map(r => r.slug),
      verification: { status: spec.verified.status },
      links: {
        preview: SITE_URL + effectResourcePath(slug),
        spec: SITE_URL + effectResourcePath(slug, "spec.json"),
        prompt: SITE_URL + effectResourcePath(slug, "prompt.md"),
      },
    };
  });
  return {
    schemaVersion: 1, siteUrl: SITE_URL, count: effects.length, locales: ["zh", "en"],
    promptStacks: PROMPT_STACKS, variants: VARIANTS, groups, effects,
  };
}
