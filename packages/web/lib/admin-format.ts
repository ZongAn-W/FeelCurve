import type { AdminLocale } from "./admin-i18n";

const numberFormatter = new Intl.NumberFormat("en-US");

export function fmtNum(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "–";
  return numberFormatter.format(value);
}

export function fmtRatio(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "–";
  return (value * 100).toFixed(digits) + "%";
}

export function fmtCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000000) return (value / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (abs >= 10000) return (value / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return numberFormatter.format(value);
}

function beijingParts(value: Date | string | number): { date: string; time: string } | null {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return { date: get("year") + "-" + get("month") + "-" + get("day"), time: hour + ":" + get("minute") + ":" + get("second") };
}

export function fmtDateTime(value: string | Date | null | undefined): string {
  if (!value) return "–";
  const parts = beijingParts(value);
  return parts ? parts.date + " " + parts.time : "–";
}

export function fmtDateTimeShort(value: string | Date | null | undefined): string {
  if (!value) return "–";
  const parts = beijingParts(value);
  return parts ? parts.date.slice(5) + " " + parts.time : "–";
}

export function fmtDate(value: string | Date | null | undefined): string {
  if (!value) return "–";
  const parts = beijingParts(value);
  return parts ? parts.date : "–";
}

export function fmtDuration(ms: number | null | undefined, locale: AdminLocale): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return "–";
  if (ms < 1000) return Math.round(ms) + " ms";
  if (ms < 60000) return (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + (locale === "zh" ? " 秒" : " s");
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.round((ms % 60000) / 1000);
  return minutes + (locale === "zh" ? " 分 " : "m ") + seconds + (locale === "zh" ? " 秒" : "s");
}

export function fmtBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return "–";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
}

export function shortId(id: string): string {
  return id.length > 10 ? id.slice(0, 8) : id;
}

export type Delta = { kind: "none" | "new" | "flat" | "value"; pct?: number };

export function deltaOf(current: number, previous: number | null | undefined): Delta {
  if (previous === null || previous === undefined) return { kind: "none" };
  if (previous === 0) return current > 0 ? { kind: "new" } : { kind: "flat" };
  const pct = ((current - previous) / previous) * 100;
  if (Math.abs(pct) < 0.05) return { kind: "flat", pct: 0 };
  return { kind: "value", pct };
}
