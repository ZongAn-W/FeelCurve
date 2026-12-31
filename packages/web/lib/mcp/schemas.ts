import { z } from "zod/v4";
import { PROMPT_STACKS, VARIANTS } from "@/content/effects/types";
import { effectGroups } from "../effect-catalog";

export { toolNames } from "./setup";

const text = z.string();
const slug = text.min(1).describe("Live effect slug from search_effects");
const group = z.enum(effectGroups.map(g => g.id));
export const lang = z.enum(["zh", "en"]);
export const stack = z.enum(PROMPT_STACKS);
export const variant = z.enum(VARIANTS);
const values = z.record(z.string(), z.union([z.number(), z.boolean()]));

export const searchInput = z.strictObject({
  query: text.max(120).default("").describe("Short public keywords or motion intent, e.g. cart quantity, spring return, or scroll parallax"),
  group: group.default("all"),
  lang: lang.default("zh"),
  limit: z.int().min(1).max(10).default(5),
  offset: z.int().nonnegative().default(0),
});
export const detailInput = z.strictObject({ slug, lang: lang.default("zh") });
export const promptInput = z.strictObject({
  slug: slug.optional(),
  presetUrl: text.optional().describe("Clean HTTPS FeelCurve effect link, instead of slug and presetId"),
  presetId: text.optional().describe("Preset ID listed for this slug by get_effect"),
  params: values.optional().describe("Overrides by key, using numbers and booleans from get_effect"),
  stack: stack.optional().describe("Defaults to the link setting or react. Use auto if unknown."),
  variant: variant.optional().describe("Defaults to the link setting or full. Use retrofit for existing UI."),
  lang: lang.optional().describe("Prompt language from the link or zh unless specified"),
});

const strings = z.array(text);
const identity = {
  slug, name: text, tagline: text, description: text, tags: strings, group: group.exclude(["all"]),
};
const verification = z.strictObject({ status: z.enum(["pending", "verified"]) });
const param = { key: text, label: text };
const numeric = z.strictObject({
  ...param, kind: z.literal("number"), default: z.number(), min: z.number(), max: z.number(),
  step: z.number(), unit: text,
});
const toggle = z.strictObject({ ...param, kind: z.literal("boolean"), default: z.boolean() });

export const searchOutput = z.strictObject({
  total: z.int().nonnegative(),
  items: z.array(z.strictObject({ ...identity, scenario: text, scenarios: strings, previewUrl: text, verification })),
  nextOffset: z.int().nonnegative().nullable(),
});
export const detailOutput = z.strictObject({
  ...identity, category: text, params: z.array(z.union([numeric, toggle])),
  presets: z.array(z.strictObject({ id: text, label: text, params: values })).length(3),
  guide: z.strictObject({
    scenarios: strings, limit: text, param: numeric, tip: text, notes: strings,
    related: z.array(z.strictObject({ slug, name: text, reason: text })),
  }),
  promptStacks: z.array(stack), variants: z.array(variant), verification,
  links: z.strictObject({ preview: text, spec: text, prompt: text }),
});
export const promptOutput = z.strictObject({
  schemaVersion: z.literal(1), slug, name: text, params: values, stack, variant, lang,
  presetUrl: text, specUrl: text, promptUrl: text, matchedPresetId: text.nullable(),
  fileScope: z.strictObject({ mode: z.enum(["existing", "auto", "create"]), files: strings }),
  dependencies: strings, checklist: strings.length(7), prompt: text,
  verification: verification.extend({ tools: strings.optional(), date: text.optional(), note: text.optional() }),
});
