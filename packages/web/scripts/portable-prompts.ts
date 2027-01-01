import type { PromptModule } from "../content/effects/prompt-modules";
import { defaultParams, PROMPT_STACKS, VARIANTS, type Params } from "../content/effects/types";
import { portablePromptSchema, SOURCE_MARKER, type PortablePrompt } from "../../api/src/catalog/prompt-data";
import { portablePrompt, portableRows } from "../lib/portable-prompt";
import { deepStrictEqual } from "node:assert";

// Convert the original custom builders into a bounded text dictionary. Numeric
// fields use finite single-slider tables or, for coupled formulas, two axes.
function pool<T>(list: T[]) {
  const map = new Map<string, number>();
  return (item: T) => {
    const key = typeof item === "string" ? item : JSON.stringify(item);
    let i = map.get(key);
    if (i === undefined) {
      i = list.length;
      map.set(key, i);
      list.push(item);
    }
    return i;
  };
}
export function exportPromptData({ spec, buildPrompt }: PromptModule): PortablePrompt {
  const zeroBranches: Record<string, string[]> = {
    "magnetic-button": ["pull"],
    "jelly-toggle": ["dragSlop"],
    "stagger-list": ["rise"],
    "staggered-text": ["blur", "maxDelayMs"],
  };
  const flags = [
    ...spec.params.filter((p) => p.kind === "boolean").map((p) => p.key),
    ...(zeroBranches[spec.slug] ?? []),
  ];
  const grids = spec.params.flatMap((p) =>
    p.kind === "number"
      ? [
          {
            key: p.key,
            min: p.min,
            max: p.max,
            step: p.step,
            count: Math.floor((p.max - p.min) / p.step + 1e-7) + 1,
          },
        ]
      : [],
  );
  const data: PortablePrompt = { version: 1, flags, grids, lines: [], blocks: [], slots: [], variants: {} };
  const putLine = pool(data.lines),
    putBlock = pool(data.blocks),
    putSlot = pool(data.slots);
  const values = grids.map((g) =>
    Array.from({ length: g.count }, (_, i) => Number((g.min + g.step * i).toFixed(4))),
  );
  for (let state = 0; state < 2 ** flags.length; state++) {
    const initial = defaultParams(spec);
    flags.forEach((k, i) => {
      const on = Boolean(state & (1 << i));
      initial[k] = typeof initial[k] === "boolean" ? on : on ? grids.find((g) => g.key === k)!.step : 0;
    });
    const define = (mode: string, render: (p: Params) => string[]) => {
      const parts = (p: Params) =>
        render(p)
          .join("\n")
          .split(/(\d+(?:\.\d+)?)/g);
      const baseline = parts(initial);
      const positions = new Map<number, number[]>();
      function at(axis: number, x: number) {
        const k = grids[axis].key;
        return flags.includes(k) && (!initial[k] || !x) ? initial[k] : x;
      }
      for (const [axis, grid] of grids.entries()) {
        for (const x of [values[axis][0], values[axis][1], values[axis].at(-1)!]) {
          const sample = parts({ ...initial, [grid.key]: at(axis, x) });
          if (sample.length !== baseline.length)
            throw Error([spec.slug, state, mode, grid.key, "token count"].join(" "));
          sample.forEach((str, i) => {
            if (str === baseline[i]) return;
            const keys = positions.get(i) ?? [];
            if (!keys.includes(axis)) keys.push(axis);
            positions.set(i, keys);
          });
        }
      }
      const groups = new Map<string, number[]>();
      for (const [index, axes] of positions) {
        const key = axes.join(",");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(index);
      }
      for (const [list, indices] of groups) {
        const axes = list.split(",").map(Number);
        // The stagger total and toast lifetime have a third, purely additive duration.
        let add: [number, number] | undefined;
        if (
          axes.length === 3 &&
          ["stagger-list", "toast-exit"].includes(spec.slug) &&
          mode.endsWith(".rows")
        ) {
          const [idx] = axes.splice(1, 1);
          add = [idx, Number(initial[grids[idx].key])];
        }
        if (axes.length > 2) throw Error("Unsupported interaction " + list);
        const all = indices.map(() => [] as string[]);
        const [a, b] = axes;
        for (const x of values[a]) {
          for (const y of values[b] ?? [0]) {
            const p = { ...initial, [grids[a].key]: at(a, x) };
            if (b !== undefined) p[grids[b].key] = at(b, y);
            const token = parts(p);
            indices.forEach((i, j) => all[j].push(token[i]));
          }
        }
        indices.forEach(
          (i, j) => (baseline[i] = "⟦" + putSlot({ axes, values: all[j], ...(add ? { add } : {}) }) + "⟧"),
        );
      }
      const lines = baseline.join("").split("\n").map(putLine);
      (data.variants[mode] ??= []).push(putBlock(lines));
    };
    for (const lang of ["zh", "en"] as const) {
      if (spec.extraRows)
        define(lang + ".rows", (p) =>
          spec.extraRows!(p, lang).flatMap((r) => [
            r.label,
            r.value,
            r.mono === undefined ? "" : r.mono ? "yes" : "no",
          ]),
        );
      for (const stack of PROMPT_STACKS)
        for (const variant of VARIANTS) {
          for (const existingSource of variant === "retrofit" ? ["", SOURCE_MARKER] : [""]) {
            const mode = lang + "." + stack + "." + variant + (existingSource ? ".source" : "");
            define(mode, (params) =>
              buildPrompt({ params, lang, variant, stack, existingSource }).split("\n"),
            );
          }
        }
    }
    for (let j = 0; j < 5; j++) {
      const params = { ...initial };
      grids.forEach((grid, i) => {
        params[grid.key] =
          flags.includes(grid.key) && !initial[grid.key]
            ? 0
            : values[i][
                j === 0
                  ? grid.count - 1
                  : Math.max(flags.includes(grid.key) ? 1 : 0, (23 * j + i * 13) % grid.count)
              ];
      });
      for (const lang of ["zh", "en"] as const) {
        if (spec.extraRows) deepStrictEqual(portableRows(data, params, lang), spec.extraRows(params, lang));
        for (const stack of PROMPT_STACKS)
          for (const variant of VARIANTS) {
            const args = {
              lang,
              params,
              stack,
              variant,
              existingSource: j % 2 ? "demo()\n\x60\x60\x60\n" : "",
            };
            const old = buildPrompt(args),
              now = portablePrompt(data, args);
            if (old !== now) {
              let pos = 0;
              while (old[pos] === now[pos]) pos++;
              throw Error(
                JSON.stringify({
                  slug: spec.slug,
                  params,
                  lang,
                  stack,
                  variant,
                  at: pos,
                  left: old.slice(pos - 20, pos + 40),
                  right: now.slice(pos - 20, pos + 40),
                }),
              );
            }
          }
      }
    }
  }
  return portablePromptSchema.parse(data);
}
