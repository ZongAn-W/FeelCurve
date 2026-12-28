import type { PromptModule } from "@/content/effects/prompt-modules";
import { normalizeParams, PROMPT_STACKS, VARIANTS, type Params } from "@/content/effects/types";
import { buildEffectUrl, type EffectPageState } from "./effect-url";

export const exportTypes = {
  md: "text/markdown; charset=utf-8",
  json: "application/json; charset=utf-8",
};
export type ExportFormat = keyof typeof exportTypes;

// Always start with a clean path. Only known parameters and public choices travel.
export function publicEffectUrl(
  origin: string,
  { spec }: PromptModule,
  state: EffectPageState,
  resource: "prompt.md" | "spec.json" | "" = "",
) {
  const path = `/effects/${spec.slug}${resource && `/${resource}`}`;
  return buildEffectUrl(path, spec, state, origin);
}

export function publicEffectSpec(
  module: PromptModule,
  state: EffectPageState,
  origin: string,
) {
  const { spec, buildPrompt } = module;
  const { stack, variant, promptLang: lang } = state;
  const params = normalizeParams(spec, state.params);
  const target = stack === "auto" ? null : spec.stacks[stack];
  const mode = variant === "retrofit" ? "existing" : target ? "create" : "auto";
  return {
    schemaVersion: 1,
    slug: spec.slug,
    name: spec.name[lang],
    params,
    stack,
    variant,
    lang,
    presetUrl: publicEffectUrl(origin, module, state),
    fileScope: { mode, files: mode === "create" && target ? target.files : [] },
    dependencies: target?.deps ?? [],
    checklist: spec.checklist[lang],
    verification: { ...spec.verified, note: spec.verified.note?.[lang] },
    // Never forward the original state or reuse the on-screen retrofit prompt.
    prompt: buildPrompt({ params, stack, variant, lang }),
  };
}

export function exportFile(
  spec: ReturnType<typeof publicEffectSpec>,
  format: ExportFormat,
) {
  const { slug, stack, variant, lang } = spec;
  return {
    name: [slug, stack, variant, lang, format].join("."),
    type: exportTypes[format],
    body: format === "md" ? spec.prompt : JSON.stringify(spec, null, 2),
  };
}

export function exportAll({ spec, buildPrompt }: PromptModule, raw: Params) {
  const params = normalizeParams(spec, raw);
  const parts: string[] = [];
  for (const stack of PROMPT_STACKS) {
    for (const variant of VARIANTS) {
      for (const lang of ["zh", "en"] as const) {
        parts.push(
          `# ${spec.slug} · ${stack} · ${variant} · ${lang}`,
          "",
          buildPrompt({ params, stack, variant, lang }),
          "", "---", "",
        );
      }
    }
  }
  return { name: `${spec.slug}-prompts.md`, type: exportTypes.md, body: parts.join("\n") };
}
