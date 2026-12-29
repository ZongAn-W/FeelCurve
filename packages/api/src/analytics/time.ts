export const BEIJING_OFFSET_MS = 8 * 3_600_000;
export const DAY_MS = 86_400_000;

/** Day number counted from 1970-01-01 in Asia/Shanghai (no DST). */
export function beijingDay(ms: number = Date.now()): number {
  return Math.floor((ms + BEIJING_OFFSET_MS) / DAY_MS);
}

export function dayStartUtc(day: number): Date {
  return new Date(day * DAY_MS - BEIJING_OFFSET_MS);
}

export function dayEndUtc(day: number): Date {
  return new Date((day + 1) * DAY_MS - BEIJING_OFFSET_MS);
}

export function dayString(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

export function parseDayString(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const y = Number(match[1]); const m = Number(match[2]); const d = Number(match[3]);
  const ms = Date.UTC(y, m - 1, d);
  const back = new Date(ms);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
  if (y < 2020 || y > 2100) return null;
  return Math.floor(ms / DAY_MS);
}

/** Formats an instant in Beijing time without relying on host timezone data. */
export function formatBeijing(value: Date | number | string | null | undefined): string {
  if (value === null || value === undefined) return "";
  const ms = value instanceof Date ? value.getTime() : typeof value === "number" ? value : new Date(value).getTime();
  if (!Number.isFinite(ms)) return "";
  const shifted = new Date(ms + BEIJING_OFFSET_MS);
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())} ${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}`;
}

export function startOfBeijingMonth(day: number): number {
  const shifted = new Date(day * DAY_MS);
  return Math.floor(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), 1) / DAY_MS);
}

export function addMonthsToDay(day: number, months: number): number {
  const shifted = new Date(day * DAY_MS);
  return Math.floor(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + months, 1) / DAY_MS);
}
