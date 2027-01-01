import { z } from "zod";

// No scripts or expressions from a package are evaluated. Values are lookups
// on the same finite grids the sliders and preset URLs already use.
const index = z.int().nonnegative();
const key = z.string().regex(/^[A-Za-z][\w]{0,63}$/);
const grid = z.object({
  key,
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  count: index.max(500),
});
export const portablePromptSchema = z
  .object({
    version: z.literal(1),
    flags: z.array(key).max(6),
    grids: z.array(grid).max(16),
    slots: z
      .array(
        z.object({
          axes: z.array(index).min(1).max(2),
          add: z.tuple([index, z.number()]).optional(),
          values: z.array(z.string().max(40)).max(4096),
        }),
      )
      .max(256),
    lines: z.array(z.string().max(12000)).max(4096),
    blocks: z.array(z.array(index).max(512)).max(3000),
    variants: z.record(
      z.string().regex(/^(zh|en)\.(rows|(auto|react|vanilla|vue|gsap)\.(full|compact|retrofit)(\.source)?)$/),
      z.array(index).max(64),
    ),
  })
  .superRefine((v, ctx) => {
    const fail = () => ctx.addIssue({ code: "custom", message: "Invalid portable prompt data" });
    if (v.grids.some((g) => g.count !== Math.floor((g.max - g.min) / g.step + 1e-7) + 1 || g.count < 1))
      return fail();
    if (
      v.slots.some(
        (s) =>
          (s.add && !v.grids[s.add[0]]) ||
          s.values.length !== s.axes.reduce((n, a) => n * (v.grids[a]?.count ?? 0), 1) ||
          !s.values.length,
      )
    )
      return fail();
    const sizes = v.lines.map(
      (l) => l.replace(/⟦(\d+)⟧/g, (_, id) => (v.slots[Number(id)] ? "x".repeat(40) : "")).length,
    );
    if (v.lines.some((l) => [...l.matchAll(/⟦(\d+)⟧/g)].some((m) => !v.slots[Number(m[1])]))) return fail();
    if (v.blocks.some((b) => b.reduce((n, i) => n + (sizes[i] ?? Infinity), 0) > 64000)) return fail();
    for (const ids of Object.values(v.variants)) {
      if (ids.length !== 2 ** v.flags.length || ids.some((i) => !v.blocks[i])) return fail();
    }
    for (const lang of ["zh", "en"]) {
      for (const stack of ["auto", "react", "vanilla", "vue", "gsap"]) {
        for (const variant of ["full", "compact", "retrofit", "retrofit.source"]) {
          if (!v.variants[[lang, stack, variant].join(".")]) return fail();
        }
      }
    }
  });
export type PortablePrompt = z.infer<typeof portablePromptSchema>;
export const SOURCE_MARKER = "⟦source⟧";
export function renderData(data: PortablePrompt, mode: string, params: Record<string, number | boolean>) {
  const state = data.flags.reduce((mask, k, i) => mask + (params[k] ? 2 ** i : 0), 0);
  const index = data.variants[mode]?.[state];
  if (index === undefined) return [];
  const offsets = data.grids.map((g) =>
    Math.max(0, Math.min(g.count - 1, Math.round((Number(params[g.key]) - g.min) / g.step))),
  );
  return data.blocks[index].map((i) =>
    data.lines[i].replace(/⟦(\d+)⟧/g, (_, id) => {
      const slot = data.slots[Number(id)];
      const j = slot.axes.reduce((n, a) => n * data.grids[a].count + offsets[a], 0);
      if (slot.add)
        return String(Number(slot.values[j]) + Number(params[data.grids[slot.add[0]].key]) - slot.add[1]);
      return slot.values[j] ?? "";
    }),
  );
}
