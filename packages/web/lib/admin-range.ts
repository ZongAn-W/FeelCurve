import { RANGE_PRESETS } from "./admin-i18n";

export function adminRange(search: Pick<URLSearchParams, "get">) {
  const from = search.get("from") ?? "";
  const to = search.get("to") ?? "";
  const requested = search.get("range") ?? (from && to ? "custom" : "7d");
  if (requested === "custom" && from && to) return { range: requested, from, to };
  const range = requested !== "custom" && RANGE_PRESETS.some((item) => item.id === requested) ? requested : "7d";
  return { range, from: "", to: "" };
}

// Only the report dates are shared across sections. Sorting and filters are local.
export function reportHref(path: string, { range, from, to }: ReturnType<typeof adminRange>) {
  if (range === "7d") return path;
  const query = new URLSearchParams({ range });
  if (range === "custom") {
    query.set("from", from);
    query.set("to", to);
  }
  return path + "?" + query.toString();
}

export function customRangeError(from: string, to: string, today: string) {
  if (!from || !to) return "missing";
  if (from > to) return "reversed";
  if (to > today) return "future";
  if (Date.parse(to) - Date.parse(from) >= 732 * 86400000) return "tooLong";
  return null;
}
