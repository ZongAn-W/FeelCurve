import { z } from "zod";
import { portablePromptSchema } from "./prompt-data";
export const slug = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const ratingText = z.string().trim().min(1).max(16000);
export const ratingSchema = z.object({
  scores: z.array(z.int().min(1).max(5)).length(6),
  scene: ratingText,
  notes: z.tuple([ratingText, ratingText]),
});
function schema(draft: boolean) {
  const text = z
    .string()
    .trim()
    .min(draft ? 0 : 1)
    .max(16000);
  const both = z.object({ zh: text, en: text });
  const params = z.record(z.string(), z.union([z.boolean(), z.number()]));
  const key = z
    .string()
    .regex(/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/)
    .refine((k) => !["constructor", "prototype", "stack", "lang", "variant"].includes(k));
  const param = z.discriminatedUnion("kind", [
    z.object({
      key,
      label: both,
      kind: z.literal("number"),
      min: z.number(),
      max: z.number(),
      step: z.number().positive(),
      unit: z.string(),
      default: z.number(),
    }),
    z.object({ key, label: both, kind: z.literal("boolean"), default: z.boolean() }),
  ]);
  const stack = z.object({
    label: text,
    context: both,
    files: z.array(text).min(1),
    deps: z.array(text),
    depsNote: both,
    notes: z.object({ zh: z.array(text), en: z.array(text) }),
  });
  const seo = z.object({ title: text, description: text });

  return z.object({
    spec: z.object({
      slug,
      name: both,
      tagline: both,
      description: both,
      stageHint: both.optional(),
      tags: z.array(text).min(draft ? 0 : 3),
      category: z.enum(["pointer", "text", "layout", "scroll"]),
      status: z.literal("live"),
      params: z.array(param).min(2).max(40),
      stacks: z.object({ react: stack, vanilla: stack, vue: stack, gsap: stack }),
      sourcePath: text,
      verified: z.object({
        status: z.enum(["verified", "pending"]),
        tools: z.array(text).optional(),
        date: text.optional(),
        note: both.optional(),
      }),
      checklist: z.object({ zh: z.array(text).length(7), en: z.array(text).length(7) }),
      previewParams: params.optional(),
      previewWidth: z.number().positive().optional(),
      previewScale: z.number().positive().optional(),
    }),
    guide: z.object({
      scenarios: z.array(both).length(5),
      limit: both,
      param: key,
      tip: both,
      notes: z.array(both).min(2).max(4),
      related: z
        .array(z.object({ slug: draft ? z.string() : slug, reason: both }))
        .min(draft ? 0 : 2)
        .max(3),
    }),
    search: z.array(text).min(draft ? 0 : 1),
    presets: z.array(z.object({ id: slug, label: both, params })).length(2),
    seo: z.object({ zh: seo, en: seo }),
    templates: z.record(
      z.string().regex(/^(zh|en)\.(auto|react|vanilla|gsap|vue|all)\.(full|compact|retrofit|all)$/),
      text,
    ),
    promptData: portablePromptSchema.optional(),
    packageId: z
      .string()
      .regex(/^[a-z0-9]+$/)
      .nullable(),
    // Set by the API from the stored package manifest on publish. Kept
    // optional so content written for V1/V2 archives remains valid.
    runtimeVersion: z.string().regex(/^[a-z0-9][a-z0-9.-]{0,63}$/).optional(),
    instructions: z.object({ geometry: both, behavior: z.array(both).min(1), avoid: both }).optional(),
  });
}
export const draftSchema = schema(true);
export const content = schema(false);

export function validatePackageContent(
  raw: unknown,
  id: string,
  live: Set<string>,
  previous?: string | null,
) {
  const parsed = content.safeParse(raw);
  if (!parsed.success)
    throw new Error(
      "INVALID_CONTENT " +
        parsed.error.issues
          .slice(0, 4)
          .map((i) => i.path.join("."))
          .join(", "),
    );
  const c = parsed.data,
    s = c.spec;
  const fail = (path: string) => {
    throw new Error("INVALID_CONTENT " + path);
  };
  if (c.presets.some((p) => !/^[a-z][a-z0-9-]*$/.test(p.id))) fail("presets.id");
  if (id !== s.slug || new Set(s.params.map((p) => p.key)).size !== s.params.length) fail("slug/params");
  const prev = previous ? content.safeParse(JSON.parse(previous)) : null;
  if (
    prev?.success &&
    prev.data.spec.params.some((old) => !s.params.some((p) => p.key === old.key && p.kind === old.kind))
  )
    fail("params.compatibility");
  if (!s.params.some((p) => p.key === c.guide.param && p.kind === "number")) fail("guide.param");
  const refs = c.guide.related.map((r) => r.slug);
  if (new Set(refs).size !== refs.length || refs.some((x) => x === id || !live.has(x))) fail("guide.related");
  const defaults = Object.fromEntries(s.params.map((p) => [p.key, p.default]));
  for (const group of [defaults, ...c.presets.map((p) => p.params), s.previewParams ?? {}]) {
    for (const [k, v] of Object.entries(group)) {
      const p = s.params.find((def) => def.key === k);
      if (!p || typeof v !== p.kind) fail("params." + k);
      if (p?.kind === "number" && typeof v === "number") {
        const n = (v - p.min) / p.step;
        if (p.min >= p.max || v < p.min || v > p.max || Math.abs(n - Math.round(n)) > 1e-7)
          fail("params." + k);
      }
    }
  }
  if (
    new Set(["default", ...c.presets.map((p) => p.id)]).size !== 3 ||
    new Set([defaults, ...c.presets.map((p) => ({ ...defaults, ...p.params }))].map((x) => JSON.stringify(x)))
      .size !== 3
  )
    fail("presets");
  for (const template of Object.values(c.templates)) {
    const allowed = new Set([
      "original",
      "params",
      "checklist",
      "files",
      "name",
      "stack",
      "variant",
      "description",
      "dependencies",
      ...s.params.map((p) => "param." + p.key),
    ]);
    const rest = template.replace(/\{\{([^{}]+)\}\}/g, (_, name) => {
      if (!allowed.has(name)) fail("templates." + name);
      return "";
    });
    if (rest.includes("{{") || rest.includes("}}")) fail("templates");
  }
  if (c.promptData) {
    for (const g of c.promptData.grids) {
      const param = s.params.find((p) => p.key === g.key);
      if (
        !param ||
        param.kind !== "number" ||
        param.min !== g.min ||
        param.max !== g.max ||
        param.step !== g.step
      )
        fail("promptData.grids");
    }
    if (c.promptData.flags.some((k) => !s.params.some((p) => p.key === k))) fail("promptData.flags");
  }
  if (c.packageId && !c.instructions && !c.promptData) fail("instructions");
  return c;
}
