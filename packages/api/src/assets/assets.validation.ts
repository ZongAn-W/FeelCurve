import { BadRequestException } from "@nestjs/common";
import { z } from "zod";
import type {
  AssetParamDefinition,
  AssetParams,
  AssetSpecDefinition,
} from "./types";

const idPattern = /^[A-Za-z0-9_-]{6,96}$/;

export const titleSchema = z.string().trim().min(1).max(60);
export const descriptionSchema = z.string().trim().max(500).default("");
export const tagsSchema = z
  .array(z.string().trim().min(1).max(24))
  .max(5)
  .default([]);
const stackSchema = z.enum(["auto", "react", "vanilla", "gsap", "vue"]);
const variantSchema = z.enum(["full", "compact", "retrofit"]);
const promptLangSchema = z.enum(["zh", "en"]);

export const targetSchema = z
  .object({
    kind: z.literal("catalog"),
    slug: z.string().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    specRef: z.string().min(1).max(96),
  })
  .strict();

export const settingSchema = z
  .object({
    target: targetSchema,
    params: z.record(
      z.string(),
      z.union([z.number().finite(), z.boolean()]),
    ),
    stack: stackSchema,
    variant: variantSchema,
    promptLang: promptLangSchema,
  })
  .strict();

const addToSchema = z
  .object({
    collectionId: z.string().min(1).max(96),
    expectedRevision: z.number().int().positive(),
  })
  .strict();

export const createPresetSchema = settingSchema.extend({
  title: titleSchema,
  description: descriptionSchema.optional(),
  tags: tagsSchema.optional(),
  addTo: addToSchema.optional(),
  changeNote: z.string().trim().max(240).optional(),
});

export const updatePresetSchema = settingSchema.extend({
  title: titleSchema,
  description: descriptionSchema.optional(),
  tags: tagsSchema.optional(),
  expectedRevision: z.number().int().positive(),
  changeNote: z.string().trim().max(240).optional(),
});

export const restorePresetSchema = z
  .object({ expectedRevision: z.number().int().positive() })
  .strict();

export const copyPresetSchema = z
  .object({
    title: titleSchema.optional(),
    expectedRevision: z.number().int().positive().optional(),
  })
  .strict();

const entryKeySchema = z.string().min(6).max(96).regex(idPattern);
const sceneSchema = z.string().trim().max(240).default("");

const collectionTargetSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("effect"),
      slug: z.string().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    })
    .strict(),
  z
    .object({
      kind: z.literal("preset"),
      presetId: z.string().min(1).max(96),
      versionId: z.string().min(1).max(96).optional(),
    })
    .strict(),
  // Existing unavailable entries can be kept without being silently dropped
  // or resolved back to a new target. Only owner-side collection updates use it.
  z.object({ kind: z.literal("placeholder") }).strict(),
]);

const entrySchema = z
  .object({
    entryKey: entryKeySchema.optional(),
    target: collectionTargetSchema,
    scene: sceneSchema.optional(),
  })
  .strict();

export const createCollectionSchema = z
  .object({
    title: titleSchema,
    description: descriptionSchema.optional(),
    tags: tagsSchema.optional(),
    entries: z.array(entrySchema).max(100).default([]),
    changeNote: z.string().trim().max(240).optional(),
  })
  .strict();

export const updateCollectionSchema = createCollectionSchema.extend({
  expectedRevision: z.number().int().positive(),
});

export const addEntrySchema = z
  .object({
    expectedRevision: z.number().int().positive(),
    target: collectionTargetSchema,
    scene: sceneSchema.optional(),
  })
  .strict();

export const noteSchema = z
  .object({ text: z.string().trim().max(2000) })
  .strict();

export type CreatePresetInput = z.infer<typeof createPresetSchema>;
export type UpdatePresetInput = z.infer<typeof updatePresetSchema>;
export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionInput = z.infer<typeof updateCollectionSchema>;
export type CollectionEntryInput = z.infer<typeof entrySchema>;
export type CollectionTargetInput = z.infer<typeof collectionTargetSchema>;

export function parseBody<T>(schema: z.ZodType<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new BadRequestException({
      statusCode: 400,
      message: "INVALID_INPUT",
      issues: parsed.error.issues.slice(0, 12).map((issue) => ({
        path: issue.path.join("."),
        code: issue.code,
        message: issue.message,
      })),
    });
  }
  return parsed.data;
}

export function normalizeTags(tags: readonly string[]): string[] {
  return [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))].slice(0, 5);
}

export type Setting = {
  slug: string;
  specRef: string;
  runtimeRef: string;
  params: AssetParams;
  stack: "auto" | "react" | "vanilla" | "gsap" | "vue";
  variant: "full" | "compact" | "retrofit";
  promptLang: "zh" | "en";
};

export type SettingIssue = {
  key: string;
  code:
    | "missing"
    | "unknown"
    | "type"
    | "min"
    | "max"
    | "step"
    | "non_finite";
  value?: number | boolean | null;
  suggested: number | boolean | null;
};

export function defaultParams(spec: AssetSpecDefinition): AssetParams {
  return Object.fromEntries(
    spec.params.map((param) => [param.key, param.default]),
  ) as AssetParams;
}

export function suggestedNumber(
  param: Extract<AssetParamDefinition, { kind: "number" }>,
  _value: unknown,
): number {
  // No implicit truncation is written back. The suggestion is always snapped
  // to the current step grid and clamped into range.
  const raw = typeof _value === "number" && Number.isFinite(_value) ? _value : param.default;
  const snapped = Math.round((raw - param.min) / param.step) * param.step + param.min;
  const clamped = Math.min(Math.max(snapped, param.min), param.max);
  return Number(clamped.toFixed(8));
}

export function validateParams(
  spec: AssetSpecDefinition,
  raw: Record<string, unknown>,
): SettingIssue[] {
  const issues: SettingIssue[] = [];
  const known = new Set(spec.params.map((param) => param.key));
  for (const key of Object.keys(raw)) {
    if (!known.has(key)) {
      issues.push({
        key,
        code: "unknown",
        value:
          typeof raw[key] === "number" || typeof raw[key] === "boolean"
            ? (raw[key] as number | boolean)
            : null,
        suggested: null,
      });
    }
  }
  for (const param of spec.params) {
    if (!(param.key in raw)) {
      issues.push({
        key: param.key,
        code: "missing",
        suggested: param.default,
      });
      continue;
    }
    const value = raw[param.key];
    if (param.kind === "boolean") {
      if (typeof value !== "boolean") {
        issues.push({
          key: param.key,
          code: "type",
          value: typeof value === "number" ? value : null,
          suggested: param.default,
        });
      }
      continue;
    }
    if (typeof value !== "number") {
      issues.push({
        key: param.key,
        code: "type",
        value: typeof value === "boolean" ? value : null,
        suggested: suggestedNumber(param, value),
      });
      continue;
    }
    if (!Number.isFinite(value)) {
      issues.push({
        key: param.key,
        code: "non_finite",
        value: null,
        suggested: suggestedNumber(param, value),
      });
      continue;
    }
    const suggested = suggestedNumber(param, value);
    if (value < param.min) {
      issues.push({ key: param.key, code: "min", value, suggested });
      continue;
    }
    if (value > param.max) {
      issues.push({ key: param.key, code: "max", value, suggested });
      continue;
    }
    const steps = (value - param.min) / param.step;
    if (Math.abs(steps - Math.round(steps)) > 1e-7) {
      issues.push({ key: param.key, code: "step", value, suggested });
    }
  }
  return issues;
}

export function settingFromInput(
  spec: AssetSpecDefinition,
  input: z.infer<typeof settingSchema>,
): Setting {
  return {
    slug: spec.slug,
    specRef: spec.specRef,
    runtimeRef: spec.runtimeRef,
    params: input.params as AssetParams,
    stack: input.stack,
    variant: input.variant,
    promptLang: input.promptLang,
  };
}

export function isAllowedKey(value: string): boolean {
  return value.length > 0 && value.length <= 128 && /^[\x21-\x7e]+$/.test(value);
}
