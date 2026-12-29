import { BadRequestException } from "@nestjs/common";
import { addMonthsToDay, BEIJING_OFFSET_MS, beijingDay, dayStartUtc, parseDayString, startOfBeijingMonth } from "../analytics/time";

export const RANGE_PRESETS = ["today", "yesterday", "7d", "14d", "30d", "90d", "thisMonth", "lastMonth", "all", "custom"] as const;
export type RangePreset = (typeof RANGE_PRESETS)[number];
export type Granularity = "hour" | "day" | "week" | "month";
export const GRANULARITIES: Granularity[] = ["hour", "day", "week", "month"];
const ALL_START_DAY = parseDayString("2020-01-01") ?? 18262;
const MAX_CUSTOM_DAYS = 732;

export type ResolvedRange = {
  preset: RangePreset;
  fromDay: number;
  toDay: number;
  from: string;
  to: string;
  days: number;
  isAll: boolean;
  prevFromDay: number | null;
  prevToDay: number | null;
};

export type Bucket = { key: string; startDay: number; startMs: number; endMs: number };

export function queryString(value: unknown): string | undefined {
  if (Array.isArray(value)) return value.length ? queryString(value[0]) : undefined;
  return typeof value === "string" ? value : undefined;
}

export function assertKnownQuery(query: Record<string, unknown>, allowed: string[]) {
  for (const key of Object.keys(query)) if (!allowed.includes(key)) throw new BadRequestException("UNKNOWN_QUERY_PARAMETER");
}

export function resolveRange(query: Record<string, unknown>): ResolvedRange {
  const rawPreset = queryString(query.range) ?? (queryString(query.from) || queryString(query.to) ? "custom" : "7d");
  if (!(RANGE_PRESETS as readonly string[]).includes(rawPreset)) throw new BadRequestException("INVALID_RANGE");
  const preset = rawPreset as RangePreset;
  const today = beijingDay(Date.now());
  let fromDay: number;
  let toDay = today;
  let prevFromDay: number | null = null;
  let prevToDay: number | null = null;
  let isAll = false;

  const spanPrev = (from: number, to: number) => {
    const len = to - from + 1;
    prevToDay = from - 1;
    prevFromDay = prevToDay - len + 1;
  };

  if (preset === "today") { fromDay = today; spanPrev(fromDay, toDay); }
  else if (preset === "yesterday") { fromDay = today - 1; toDay = today - 1; spanPrev(fromDay, toDay); }
  else if (preset === "7d") { fromDay = today - 6; spanPrev(fromDay, toDay); }
  else if (preset === "14d") { fromDay = today - 13; spanPrev(fromDay, toDay); }
  else if (preset === "30d") { fromDay = today - 29; spanPrev(fromDay, toDay); }
  else if (preset === "90d") { fromDay = today - 89; spanPrev(fromDay, toDay); }
  else if (preset === "thisMonth") {
    fromDay = startOfBeijingMonth(today);
    prevToDay = fromDay - 1;
    prevFromDay = startOfBeijingMonth(prevToDay);
  } else if (preset === "lastMonth") {
    toDay = startOfBeijingMonth(today) - 1;
    fromDay = startOfBeijingMonth(toDay);
    prevToDay = fromDay - 1;
    prevFromDay = startOfBeijingMonth(prevToDay);
  } else if (preset === "all") {
    fromDay = ALL_START_DAY;
    isAll = true;
  } else {
    const fromRaw = queryString(query.from);
    const toRaw = queryString(query.to);
    if (!fromRaw || !toRaw || !/^\d{4}-\d{2}-\d{2}$/.test(fromRaw) || !/^\d{4}-\d{2}-\d{2}$/.test(toRaw)) {
      throw new BadRequestException("INVALID_CUSTOM_RANGE");
    }
    const parsedFrom = parseDayString(fromRaw);
    const parsedTo = parseDayString(toRaw);
    if (parsedFrom === null || parsedTo === null) throw new BadRequestException("INVALID_CUSTOM_RANGE");
    fromDay = parsedFrom;
    toDay = parsedTo;
    if (toDay < fromDay) throw new BadRequestException("INVALID_CUSTOM_RANGE");
    if (toDay - fromDay + 1 > MAX_CUSTOM_DAYS) throw new BadRequestException("RANGE_TOO_LONG");
    spanPrev(fromDay, toDay);
  }
  if (toDay > today) toDay = today;
  if (fromDay > toDay) fromDay = toDay;
  return {
    preset, fromDay, toDay, from: dayIso(fromDay), to: dayIso(toDay), days: toDay - fromDay + 1, isAll,
    prevFromDay: isAll ? null : prevFromDay, prevToDay: isAll ? null : prevToDay,
  };
}

export function dayIso(day: number): string {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}

export function defaultGranularity(range: ResolvedRange): Granularity {
  if (range.days <= 2) return "hour";
  if (range.days <= 62) return "day";
  if (range.days <= 240) return "week";
  return "month";
}

export function resolveGranularity(query: Record<string, unknown>, range: ResolvedRange): Granularity {
  const raw = queryString(query.granularity);
  if (!raw) return defaultGranularity(range);
  if (!(GRANULARITIES as string[]).includes(raw)) throw new BadRequestException("INVALID_GRANULARITY");
  const g = raw as Granularity;
  if (g === "hour" && range.days > 7) throw new BadRequestException("GRANULARITY_TOO_FINE");
  return g;
}

function weekStart(day: number) {
  return day - ((day + 3) % 7);
}

export function buildBuckets(fromDay: number, toDay: number, granularity: Granularity): Bucket[] {
  const buckets: Bucket[] = [];
  if (granularity === "hour") {
    const startMs = dayStartUtc(fromDay).getTime();
    const endMs = dayStartUtc(toDay + 1).getTime();
    for (let ms = startMs; ms < endMs; ms += 3600000) {
      buckets.push({ key: String(ms), startDay: beijingDay(ms), startMs: ms, endMs: ms + 3600000 });
    }
    return buckets;
  }
  if (granularity === "day") {
    for (let day = fromDay; day <= toDay; day++) {
      const startMs = dayStartUtc(day).getTime();
      buckets.push({ key: dayIso(day), startDay: day, startMs, endMs: startMs + 86400000 });
    }
    return buckets;
  }
  if (granularity === "week") {
    let day = weekStart(fromDay);
    const limit = weekStart(toDay);
    while (day <= limit) {
      const next = day + 7;
      buckets.push({ key: dayIso(day), startDay: day, startMs: dayStartUtc(day).getTime(), endMs: dayStartUtc(next).getTime() });
      day = next;
    }
    return buckets;
  }
  let day = startOfBeijingMonth(fromDay);
  const last = startOfBeijingMonth(toDay);
  while (day <= last) {
    const next = addMonthsToDay(day, 1);
      buckets.push({ key: dayIso(day), startDay: day, startMs: dayStartUtc(day).getTime(), endMs: dayStartUtc(next).getTime() });
    day = next;
  }
  return buckets;
}

export function bucketIndexForDay(buckets: Bucket[], day: number): number {
  const ms = day * 86400000;
  let lo = 0;
  let hi = buckets.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (ms < buckets[mid].startMs) hi = mid - 1;
    else if (ms >= buckets[mid].endMs) lo = mid + 1;
    else return mid;
  }
  return -1;
}

export function bucketIndexForMs(buckets: Bucket[], ms: number): number {
  if (!buckets.length) return -1;
  const step = buckets[0].endMs - buckets[0].startMs;
  if (step === 3600000) {
    const idx = Math.floor((ms - buckets[0].startMs) / 3600000);
    return idx >= 0 && idx < buckets.length ? idx : -1;
  }
  return bucketIndexForDay(buckets, beijingDay(ms));
}

export function nowMs() {
  return Date.now();
}

export const BEIJING_OFFSET = BEIJING_OFFSET_MS;
