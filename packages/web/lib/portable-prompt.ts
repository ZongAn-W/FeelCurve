import { renderData, SOURCE_MARKER, type PortablePrompt } from "../../api/src/catalog/prompt-data";
import { fenceFor } from "@/content/effects/shared/prompt";
import type { PromptArgs, Params, Locale, SpecRow } from "@/content/effects/types";

export function portablePrompt(
  table: PortablePrompt,
  { lang, stack, variant, params, existingSource = "" }: PromptArgs,
) {
  const source = variant === "retrofit" && existingSource.trim().length > 0;
  const lines = renderData(table, [lang, stack, variant].join(".") + (source ? ".source" : ""), params);
  if (source) {
    const i = lines.indexOf(SOURCE_MARKER);
    if (i > 0 && i < lines.length - 1) {
      const fence = fenceFor(existingSource);
      lines[i - 1] = lines[i - 1].replace(/^\x60{3}/, fence);
      lines[i] = existingSource.replace(/\n$/, "");
      lines[i + 1] = fence;
    }
  }
  return lines.join("\n");
}
export function portableRows(data: PortablePrompt, params: Params, lang: Locale): SpecRow[] {
  const lines = renderData(data, lang + ".rows", params);
  const rows: SpecRow[] = [];
  for (let i = 0; i + 2 < lines.length; i += 3)
    rows.push({
      label: lines[i],
      value: lines[i + 1],
      ...(lines[i + 2] === "yes" ? { mono: true } : lines[i + 2] === "no" ? { mono: false } : {}),
    });
  return rows;
}
