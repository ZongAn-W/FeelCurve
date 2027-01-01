import type { z } from "zod/v4";
import { livePromptModules } from "@/content/effects/prompt-modules";
import { matchPreset } from "@/content/effects/presets";
import {
  defaultParams,
  normalizeParams,
  type EffectSpec,
  type Locale,
  type ParamDef,
} from "@/content/effects/types";
import { filterEffectModules } from "../effect-catalog";
import { publicEffectSpec, publicEffectUrl } from "../effect-export";
import { effectGuide } from "../effect-guide";
import { readEffectPageState, type EffectPageState } from "../effect-url";
import { publicCatalog } from "../public-catalog";
import { SITE_URL } from "../site-info";
import { detailInput, lang, promptInput, searchInput, stack, variant } from "./schemas";

export class ToolInputError extends Error {}

// Keep Zod issue paths, unknown keys, and raw values out of tool errors.
export function parseInput<T extends z.ZodObject>(schema: T, raw: unknown): z.output<T> {
  const parsed = schema.safeParse(raw);
  // Record parsers can silently discard this key. Reject it like any unknown parameter.
  const params = raw && typeof raw === "object" && "params" in raw && raw.params;
  if (!parsed.success || (params && typeof params === "object" && Object.hasOwn(params, "__proto__"))) {
    throw new ToolInputError(
      "INVALID_INPUT: Use only documented fields, types, and ranges. Keep code and project data local.",
    );
  }
  return parsed.data;
}

export function catalogTools(list = livePromptModules) {
  const catalog = publicCatalog(list);
  const entries = new Map(catalog.effects.map((entry) => [entry.slug, entry]));
  const modules = new Map(list.map((mod) => [mod.spec.slug, mod]));

  function live(slug: string) {
    const mod = modules.get(slug);
    if (!mod) throw new ToolInputError("UNKNOWN_EFFECT: Choose a live slug from search_effects.");
    return mod;
  }

  function searchEffects(raw: unknown = {}) {
    const { query, group, lang, limit, offset } = parseInput(searchInput, raw);
    const matches = filterEffectModules(list, query, group);
    const items = matches.slice(offset, offset + limit).map(({ spec: { slug } }) => {
      const spec = modules.get(slug)!.spec;
      const { name, tagline, group, links, verification } = entries.get(slug)!;
      const scenarios = effectGuide(slug, list).scenarios.map((s) => s[lang]);
      return {
        slug,
        name: name[lang],
        tagline: tagline[lang],
        description: spec.description[lang],
        tags: spec.tags,
        scenario: scenarios[0],
        scenarios,
        group,
        previewUrl: links.preview,
        verification,
      };
    });
    return {
      total: matches.length,
      items,
      nextOffset: offset + limit < matches.length ? offset + limit : null,
    };
  }

  function localizedParam(def: ParamDef, lang: Locale) {
    const { key, kind } = def;
    const label = def.label[lang];
    if (kind === "boolean") return { key, kind, label, default: def.default };
    const { min, max, step, unit } = def;
    return { key, kind, label, default: def.default, min, max, step, unit };
  }

  function getEffect(raw: unknown) {
    const { slug, lang } = parseInput(detailInput, raw);
    const spec = live(slug).spec;
    const { name, tagline, group, category, params, presets, verification, links } = entries.get(slug)!;
    const guide = effectGuide(slug, list);
    return {
      slug,
      name: name[lang],
      tagline: tagline[lang],
      description: spec.description[lang],
      tags: spec.tags,
      group,
      category,
      params: params.map((def) => localizedParam(def, lang)),
      presets: presets.map(({ id, label, params }) => ({ id, label: label[lang], params })),
      guide: {
        scenarios: guide.scenarios.map((s) => s[lang]),
        limit: guide.limit[lang],
        param: localizedParam(guide.param, lang),
        tip: guide.tip[lang],
        notes: guide.notes.map((n) => n[lang]),
        related: guide.related.map(({ slug, name, reason }) => ({
          slug,
          name: name[lang],
          reason: reason[lang],
        })),
      },
      promptStacks: catalog.promptStacks,
      variants: catalog.variants,
      verification,
      links,
    };
  }

  function validateParam(spec: EffectSpec, key: string, value: number | boolean | string) {
    const def = spec.params.find((p) => p.key === key);
    if (!def)
      throw new ToolInputError(
        "UNKNOWN_PARAM: Use only parameter keys listed by get_effect for this effect.",
      );
    if (def.kind === "boolean") {
      if (typeof value === "boolean" || value === "0" || value === "1") return;
      throw new ToolInputError(`INVALID_TYPE: Use a boolean for ${def.key}, encoded as 1 or 0 in a URL.`);
    }
    const n = typeof value === "string" && /^-?\d+(?:\.\d+)?$/.test(value) ? Number(value) : value;
    if (typeof n !== "number" || !Number.isFinite(n)) {
      throw new ToolInputError(`INVALID_TYPE: Use a finite decimal number for ${def.key}.`);
    }
    const steps = (n - def.min) / def.step;
    if (n < def.min || n > def.max || Math.abs(steps - Math.round(steps)) > 1e-8) {
      throw new ToolInputError(
        `INVALID_VALUE: Set ${def.key} between ${def.min} and ${def.max} in steps of ${def.step}.`,
      );
    }
  }

  function fromLink(link: string) {
    const invalid = new ToolInputError(
      "INVALID_LINK: Copy a clean FeelCurve HTTPS effect link with unique public settings.",
    );
    // Match the original path before URL parsing can collapse dot segments or backslashes.
    const prefix = SITE_URL + "/effects/";
    if (!link.startsWith(prefix) || /[#\s\x00-\x1f\\]/.test(link)) throw invalid;
    const [slug] = link.slice(prefix.length).split("?", 1);
    if (!/^[a-z0-9-]+$/.test(slug)) throw invalid;
    const mod = live(slug);
    const { search, searchParams } = new URL(link);
    const seen = new Set<string>();
    for (const [key, value] of searchParams) {
      if (seen.has(key)) throw invalid;
      seen.add(key);
      if (key === "stack" || key === "variant" || key === "lang") {
        if (!{ stack, variant, lang }[key].safeParse(value).success) throw invalid;
      } else {
        validateParam(mod.spec, key, value);
      }
    }
    return { mod, state: readEffectPageState(search, mod.spec, "zh").state };
  }

  function initialState({ slug, presetUrl, presetId }: z.output<typeof promptInput>) {
    if (presetUrl !== undefined && slug === undefined && presetId === undefined) return fromLink(presetUrl);
    if (slug === undefined || presetUrl !== undefined) {
      throw new ToolInputError(
        "INVALID_SELECTION: Provide slug with an optional presetId, or presetUrl alone.",
      );
    }
    const mod = live(slug);
    const presets = entries.get(slug)!.presets;
    const preset = presets.find((p) => p.id === presetId);
    if (presetId !== undefined && !preset) {
      throw new ToolInputError("UNKNOWN_PRESET: Choose one of " + presets.map((p) => p.id).join(", ") + ".");
    }
    const state: EffectPageState = {
      params: preset?.params ?? defaultParams(mod.spec),
      stack: "react",
      variant: "full",
      promptLang: "zh",
    };
    return { mod, state };
  }

  function getEffectPrompt(raw: unknown) {
    const input = parseInput(promptInput, raw);
    const { mod, state: base } = initialState(input);
    for (const [key, value] of Object.entries(input.params ?? {})) validateParam(mod.spec, key, value);
    const state = {
      params: normalizeParams(mod.spec, { ...base.params, ...input.params }),
      stack: input.stack ?? base.stack,
      variant: input.variant ?? base.variant,
      promptLang: input.lang ?? base.promptLang,
    };
    return {
      ...publicEffectSpec(mod, state, SITE_URL),
      matchedPresetId: matchPreset(mod.spec, state.params, entries.get(mod.spec.slug)!.presets)?.id ?? null,
      specUrl: publicEffectUrl(SITE_URL, mod, state, "spec.json"),
      promptUrl: publicEffectUrl(SITE_URL, mod, state, "prompt.md"),
    };
  }

  return { searchEffects, getEffect, getEffectPrompt };
}
export const { searchEffects, getEffect, getEffectPrompt } = catalogTools();
