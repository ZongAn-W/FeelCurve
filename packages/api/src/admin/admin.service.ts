import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { BEIJING_OFFSET_MS, DAY_MS, beijingDay, dayStartUtc, dayString } from "../analytics/time";
import {
  overviewHistory,
  describeOverviewReasons,
  overviewCompleteness,
  sortOverviewReasons,
  type OverviewCompleteness,
  type OverviewDayResult,
  type OverviewHistoryResult,
  type OverviewMetricSource,
  type OverviewTotals,
} from "./overview-history";
import { loadStackCombos } from "./stack-combos";
import { ResolvedRange, assertKnownQuery, resolveRange, resolveGranularity, defaultGranularity, queryString, buildBuckets, bucketIndexForDay, bucketIndexForMs } from "./range";
import { toNum, ratio, type Numeric } from "./shared";
import { liveSlugs } from "../copies/catalog";
import { collectionStart, type CollectionStart } from "../analytics/tracking-start";

type UsageTotals = {
  web: { raw: number; effective: number; repeats: number };
  mcp: { raw: number; effective: number; repeats: number };
  total: { raw: number; effective: number; repeats: number };
};

type UsageGroupRow = { source: string; raw: Numeric; eff: Numeric; repeats?: Numeric };
type PageTotals = { pv: number; uv: number };
type TrendStatus = "collected" | "partial" | "uncollected";
type TrendPoint = {
  key: string;
  startDay: number;
  label: string;
  status: TrendStatus;
  pv: number | null;
  uv: number | null;
  rawUsage: number | null;
  effectiveUsage: number | null;
  webCopies: number | null;
  webEffective: number | null;
  mcpGets: number | null;
  mcpEffective: number | null;
  newUsers: number;
  pvComplete: boolean;
  uvComplete: boolean;
  usageComplete: boolean;
  pvUnavailable: boolean;
  uvUnavailable: boolean;
  usageUnavailable: boolean;
  completeness: OverviewCompleteness;
  sources: OverviewTotals["sources"];
  reasons: string[];
  messages: ReturnType<typeof describeOverviewReasons>;
};

function combinedSource(sources: OverviewMetricSource[], available: boolean): OverviewMetricSource {
  if (!available) return "none";
  const concrete = sources.filter((source) => source !== "none");
  if (concrete.length === 0) return "none";
  const unique = new Set(concrete);
  if (unique.size === 1) return concrete[0];
  return "mixed";
}

function nullableSum(
  days: OverviewDayResult[],
  pick: (day: OverviewDayResult) => number | null,
): number | null {
  if (days.length === 0) return 0;
  let total = 0;
  for (const day of days) {
    const value = pick(day);
    if (value === null) return null;
    total += value;
  }
  return total;
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async sql<T>(query: string, ...params: unknown[]): Promise<T[]> {
    return this.prisma.$queryRawUnsafe<T[]>(query, ...params);
  }

  async trackingStarts(collection?: CollectionStart | null) {
    const [usage, page, mcp, user, start] = await Promise.all([
      this.prisma.usageEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.pageViewEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.mcpCallEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.user.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
      collection === undefined ? collectionStart(this.prisma) : Promise.resolve(collection),
    ]);
    const times = [usage?.occurredAt, page?.occurredAt, mcp?.occurredAt].filter((d): d is Date => d instanceof Date).map((d) => d.getTime());
    return {
      usageDetailStartAt: usage?.occurredAt ? usage.occurredAt.toISOString() : null,
      pageViewDetailStartAt: page?.occurredAt ? page.occurredAt.toISOString() : null,
      mcpCallDetailStartAt: mcp?.occurredAt ? mcp.occurredAt.toISOString() : null,
      trackingStartAt: times.length ? new Date(Math.min(...times)).toISOString() : null,
      registeredSince: user?.createdAt ? user.createdAt.toISOString() : null,
      collectionStartAt: start ? dayStartUtc(start.day).toISOString() : null,
      collectionStartDay: start?.day ?? null,
      collectionStartSource: start?.source ?? null,
    };
  }

  async usageTotals(fromDay?: number, toDay?: number): Promise<UsageTotals> {
    const where = fromDay !== undefined && toDay !== undefined ? " WHERE day BETWEEN ? AND ?" : "";
    const params = where ? [fromDay, toDay] : [];
    const rows = await this.sql<UsageGroupRow>(
      "SELECT source, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff, " +
        "COALESCE(SUM(CASE WHEN dedupReason IN ('same_day_duplicate', 'window_duplicate') THEN 1 ELSE 0 END), 0) AS repeats " +
        "FROM UsageEvent" + where + " GROUP BY source",
      ...params,
    );
    const empty = () => ({ raw: 0, effective: 0, repeats: 0 });
    const result: UsageTotals = { web: empty(), mcp: empty(), total: empty() };
    for (const row of rows) {
      if (row.source !== "web" && row.source !== "mcp") continue;
      result[row.source] = { raw: toNum(row.raw), effective: toNum(row.eff), repeats: toNum(row.repeats) };
    }
    for (const key of ["raw", "effective", "repeats"] as const) result.total[key] = result.web[key] + result.mcp[key];
    return result;
  }

  async pageTotals(fromDay: number, toDay: number): Promise<PageTotals> {
    const rows = await this.sql<{ pv: Numeric; uv: Numeric }>(
      "SELECT COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE day BETWEEN ? AND ?",
      fromDay,
      toDay,
    );
    return { pv: toNum(rows[0]?.pv), uv: toNum(rows[0]?.uv) };
  }

  private async periodMetrics(
    range: Pick<ResolvedRange, "fromDay" | "toDay">,
    archive?: OverviewHistoryResult | Promise<OverviewHistoryResult>,
    collectionStartDay: number | null = null,
    collectionStartSource: "marker" | "archive" | null = null,
  ) {
    const start = dayStartUtc(range.fromDay);
    const end = dayStartUtc(range.toDay + 1);
    const history = await (archive ?? overviewHistory(
      this.prisma, range.fromDay, range.toDay, collectionStartDay, collectionStartSource,
    ));
    const [newUsers, favoritesAdded, likesAdded] = await Promise.all([
      this.prisma.user.count({ where: { createdAt: { gte: start, lt: end } } }),
      this.prisma.effectFavorite.count({ where: { createdAt: { gte: start, lt: end } } }),
      this.prisma.effectLike.count({ where: { createdAt: { gte: start, lt: end } } }),
    ]);
    const totals = history.totals;
    return {
      pv: totals.pv,
      uv: totals.uv,
      pvComplete: totals.pvComplete,
      uvComplete: totals.uvComplete,
      usageComplete: totals.usageComplete,
      pvUnavailable: totals.pvUnavailable,
      uvUnavailable: totals.uvUnavailable,
      usageUnavailable: totals.usageUnavailable,
      rawUsage: totals.rawUsage,
      effectiveUsage: totals.effectiveUsage,
      webRaw: totals.webRaw,
      webEffective: totals.webEffective,
      mcpRaw: totals.mcpRaw,
      mcpEffective: totals.mcpEffective,
      completeness: totals.completeness,
      sources: totals.sources,
      reasons: totals.reasons,
      messages: totals.messages,
      coverage: {
        from: history.coverage.from,
        to: history.coverage.to,
        days: history.coverage.days,
        detailDays: history.coverage.detailDays,
        hourlyDetailDays: history.coverage.hourlyDetailDays,
        trustedRollupDays: history.coverage.trustedRollupDays,
        missingDays: history.coverage.missingDays.length,
        sampleMissingDays: history.coverage.missingDays.slice(0, 5).map((day) => dayString(day)),
        firstCoveredDay: history.coverage.firstCoveredDay === null ? null : dayString(history.coverage.firstCoveredDay),
        firstDetailDay: history.coverage.firstDetailDay === null ? null : dayString(history.coverage.firstDetailDay),
        firstTrustedRollupDay:
          history.coverage.firstTrustedRollupDay === null ? null : dayString(history.coverage.firstTrustedRollupDay),
      },
      newUsers,
      favoritesAdded,
      likesAdded,
    };
  }

  private async unavailablePeriodMetrics(
    range: Pick<ResolvedRange, "fromDay" | "toDay">,
    reason: string,
  ) {
    const start = dayStartUtc(range.fromDay);
    const end = dayStartUtc(range.toDay + 1);
    const [newUsers, favoritesAdded, likesAdded] = await Promise.all([
      this.prisma.user.count({ where: { createdAt: { gte: start, lt: end } } }),
      this.prisma.effectFavorite.count({ where: { createdAt: { gte: start, lt: end } } }),
      this.prisma.effectLike.count({ where: { createdAt: { gte: start, lt: end } } }),
    ]);
    const reasons = [reason];
    return {
      pv: null,
      uv: null,
      pvComplete: false,
      uvComplete: false,
      usageComplete: false,
      pvUnavailable: true,
      uvUnavailable: true,
      usageUnavailable: true,
      rawUsage: null,
      effectiveUsage: null,
      webRaw: null,
      webEffective: null,
      mcpRaw: null,
      mcpEffective: null,
      completeness: "unavailable" as OverviewCompleteness,
      sources: { pv: "none", uv: "none", usage: "none", web: "none", mcp: "none" } as OverviewTotals["sources"],
      reasons,
      messages: describeOverviewReasons(reasons, "unavailable"),
      coverage: {
        from: dayString(range.fromDay),
        to: dayString(range.toDay),
        days: 0,
        detailDays: 0,
        hourlyDetailDays: 0,
        trustedRollupDays: 0,
        missingDays: 0,
        sampleMissingDays: [] as string[],
        firstCoveredDay: null,
        firstDetailDay: null,
        firstTrustedRollupDay: null,
      },
      newUsers,
      favoritesAdded,
      likesAdded,
    };
  }

  async overview(rangeQuery: Record<string, unknown>) {
    assertKnownQuery(rangeQuery, ["range", "from", "to"]);
    const range = resolveRange(rangeQuery);
    const today = beijingDay(Date.now());
    const collection = await collectionStart(this.prisma, today);
    const beforeCollection = collection?.source === "marker" && range.toDay < collection.day;
    const allUnavailable = (range.isAll && !collection) || beforeCollection;
    let effectiveRange = range;
    if (collection && !allUnavailable) {
      const fromDay = range.isAll
        ? Math.min(Math.max(range.fromDay, collection.day), range.toDay)
        : collection.source === "marker" ? Math.max(range.fromDay, collection.day) : range.fromDay;
      const previousBeforeCollection =
        collection.source === "marker" && range.prevFromDay !== null && range.prevFromDay < collection.day;
      effectiveRange = {
        ...range,
        fromDay,
        from: dayString(fromDay),
        days: range.toDay - fromDay + 1,
        prevFromDay: previousBeforeCollection ? null : range.prevFromDay,
        prevToDay: previousBeforeCollection ? null : range.prevToDay,
      };
    }
    const [rawRangeMetrics, todayMetrics, previousMetrics, pageCopyAgg, mcpAgg, detailAll, users, favorites, likes, starts] =
      await Promise.all([
        allUnavailable
          ? this.unavailablePeriodMetrics(range, range.isAll && !collection ? "collection_start_unavailable" : "uncollected")
          : this.periodMetrics(effectiveRange, undefined, collection?.day ?? null, collection?.source ?? null),
        this.periodMetrics({ fromDay: today, toDay: today }, undefined, collection?.day ?? null, collection?.source ?? null),
        effectiveRange.prevFromDay !== null && effectiveRange.prevToDay !== null
          ? this.periodMetrics(
              { fromDay: effectiveRange.prevFromDay, toDay: effectiveRange.prevToDay },
              undefined, collection?.day ?? null, collection?.source ?? null,
            )
          : Promise.resolve(null),
        this.prisma.promptCopy.aggregate({ _sum: { count: true, effectiveCount: true } }),
        this.prisma.mcpPromptUse.aggregate({ _sum: { count: true, effectiveCount: true } }),
        this.usageTotals(),
        this.prisma.user.count(),
        this.prisma.effectFavorite.count(),
        this.prisma.effectLike.count(),
        this.trackingStarts(collection),
      ]);
    let rangeMetrics = rawRangeMetrics;
    const webRaw = pageCopyAgg._sum.count ?? 0;
    const webEffective = pageCopyAgg._sum.effectiveCount ?? 0;
    const mcpRaw = mcpAgg._sum.count ?? 0;
    const mcpEffective = mcpAgg._sum.effectiveCount ?? 0;
    const legacy = {
      webRaw: Math.max(0, webRaw - detailAll.web.raw),
      webEffective: Math.max(0, webEffective - detailAll.web.effective),
      mcpRaw: Math.max(0, mcpRaw - detailAll.mcp.raw),
      mcpEffective: Math.max(0, mcpEffective - detailAll.mcp.effective),
    };
    const cumulative = {
      webRaw, webEffective, mcpRaw, mcpEffective,
      rawUsage: webRaw + mcpRaw, effectiveUsage: webEffective + mcpEffective,
      users, favorites, likes, effects: liveSlugs.size,
    };
    const rangeFinal = range.isAll && collection
      ? (() => {
          const reasons = sortOverviewReasons(rangeMetrics.reasons.filter((reason) => reason !== "legacy_rollup"));
          const completeness = overviewCompleteness({
            pvComplete: rangeMetrics.pvComplete,
            uvComplete: rangeMetrics.uvComplete,
            usageComplete: true,
            pv: rangeMetrics.pv,
            rawUsage: cumulative.rawUsage,
          });
          return {
            ...rangeMetrics,
            usageComplete: true,
            usageUnavailable: false,
            rawUsage: cumulative.rawUsage,
            effectiveUsage: cumulative.effectiveUsage,
            webRaw: cumulative.webRaw,
            webEffective: cumulative.webEffective,
            mcpRaw: cumulative.mcpRaw,
            mcpEffective: cumulative.mcpEffective,
            sources: {
              ...rangeMetrics.sources,
              usage: "cumulative" as OverviewMetricSource,
              web: "cumulative" as OverviewMetricSource,
              mcp: "cumulative" as OverviewMetricSource,
            },
            completeness,
            reasons,
            messages: describeOverviewReasons(reasons, completeness),
          };
        })()
      : rangeMetrics;
    let previous: Record<string, unknown> | null = null;
    if (previousMetrics) {
      // The previous period reports what it can prove on its own. A missing
      // current metric makes the comparison unavailable, but does not erase a
      // trustworthy historical value.
      const pv = previousMetrics.pv;
      const uv = previousMetrics.uv;
      const webRaw = previousMetrics.webRaw;
      const webEffective = previousMetrics.webEffective;
      const mcpRaw = previousMetrics.mcpRaw;
      const mcpEffective = previousMetrics.mcpEffective;
      const rawUsage = previousMetrics.rawUsage;
      const effectiveUsage = previousMetrics.effectiveUsage;
      const pvComplete = previousMetrics.pvComplete && pv !== null;
      const uvComplete = previousMetrics.uvComplete && uv !== null;
      const usageComplete =
        previousMetrics.usageComplete &&
        rawUsage !== null &&
        effectiveUsage !== null &&
        webRaw !== null &&
        webEffective !== null &&
        mcpRaw !== null &&
        mcpEffective !== null;
      const hasComparisonGap =
        pv === null ||
        uv === null ||
        rawUsage === null ||
        effectiveUsage === null ||
        webRaw === null ||
        webEffective === null ||
        mcpRaw === null ||
        mcpEffective === null ||
        rangeMetrics.pv === null ||
        rangeMetrics.uv === null ||
        rangeMetrics.rawUsage === null ||
        rangeMetrics.effectiveUsage === null ||
        rangeMetrics.webRaw === null ||
        rangeMetrics.webEffective === null ||
        rangeMetrics.mcpRaw === null ||
        rangeMetrics.mcpEffective === null;
      const reasons = sortOverviewReasons([
        ...previousMetrics.reasons,
        ...(hasComparisonGap ? ["comparison_unavailable"] : []),
      ]);
      const completeness = overviewCompleteness({ pvComplete, uvComplete, usageComplete, pv, rawUsage });
      previous = {
        ...previousMetrics,
        pv,
        uv,
        webRaw,
        webEffective,
        mcpRaw,
        mcpEffective,
        rawUsage,
        effectiveUsage,
        pvComplete,
        uvComplete,
        usageComplete,
        pvUnavailable: !pvComplete,
        uvUnavailable: !uvComplete,
        usageUnavailable: !usageComplete,
        completeness,
        reasons,
        messages: describeOverviewReasons(reasons, completeness),
      };
    }
    return {
      range: effectiveRange,
      collectionStart: collection ? { day: dayString(collection.day), source: collection.source } : null,
      today: { day: dayString(today), ...todayMetrics },
      metrics: rangeFinal,
      previous,
      cumulative,
      legacy,
      starts,
      timezone: "Asia/Shanghai",
      updatedAt: new Date().toISOString(),
    };
  }

  async trends(rangeQuery: Record<string, unknown>) {
    assertKnownQuery(rangeQuery, ["range", "from", "to", "granularity"]);
    const range = resolveRange(rangeQuery);
    const today = beijingDay(Date.now());
    const requestedGranularity = queryString(rangeQuery.granularity);
    const [collection, starts] = await Promise.all([
      collectionStart(this.prisma, today),
      this.trackingStarts(),
    ]);
    const allUnavailable = range.isAll && !collection;
    const fromDay = range.isAll
      ? (collection ? Math.max(range.fromDay, collection.day) : range.toDay)
      : range.fromDay;
    const effectiveRange: ResolvedRange = {
      ...range,
      fromDay,
      from: dayString(fromDay),
      days: range.toDay - fromDay + 1,
    };
    const history = allUnavailable
      ? null
      : await overviewHistory(this.prisma, fromDay, range.toDay, collection?.day ?? null, collection?.source ?? null);
    const trackingStartAt = starts.trackingStartAt ? new Date(starts.trackingStartAt) : null;
    const now = Date.now();
    let granularity = resolveGranularity(rangeQuery, range);
    if (!requestedGranularity && history) {
      granularity = defaultGranularity(effectiveRange);
      if (granularity === "hour" && history.days.some((day) =>
        day.hasTrustedRollup && !day.hasHourlyDetail)) {
        granularity = "day";
      }
    }
    const buckets = history ? buildBuckets(fromDay, range.toDay, granularity) : [];
    const resolved = new Map((history?.days ?? []).map((day) => [day.day, day]));
    const coverageStartMs = collection
      ? dayStartUtc(collection.day).getTime()
      : trackingStartAt
        ? trackingStartAt.getTime()
        : null;
    const series: TrendPoint[] = buckets.map((bucket) => ({
      key: bucket.key,
      startDay: bucket.startDay,
      label: granularity === "hour" ? new Date(bucket.startMs + 8 * 3600000).toISOString().slice(0, 16).replace("T", " ") : dayString(bucket.startDay),
      status: bucket.startMs > now || coverageStartMs === null || bucket.endMs <= coverageStartMs
        ? "uncollected" : bucket.endMs > now || bucket.startMs < coverageStartMs ? "partial" : "collected",
      pv: 0, uv: 0, rawUsage: 0, effectiveUsage: 0, webCopies: 0, webEffective: 0, mcpGets: 0, mcpEffective: 0, newUsers: 0,
      pvComplete: false, uvComplete: false, usageComplete: false,
      pvUnavailable: true, uvUnavailable: true, usageUnavailable: true,
      completeness: "unavailable" as OverviewCompleteness,
      sources: { pv: "none", uv: "none", usage: "none", web: "none", mcp: "none" } as OverviewTotals["sources"],
      reasons: [] as string[],
      messages: describeOverviewReasons([], "unavailable"),
    }));
    if (granularity === "hour") {
      const hourEvents = await this.prisma.usageEvent.findMany({
        where: { day: { gte: fromDay, lte: range.toDay } },
        select: { occurredAt: true, source: true, effective: true },
      });
      for (const event of hourEvents) {
        const idx = bucketIndexForMs(buckets, event.occurredAt.getTime());
        if (idx < 0) continue;
        const eff = event.effective ? 1 : 0;
        series[idx].rawUsage = (series[idx].rawUsage ?? 0) + 1;
        series[idx].effectiveUsage = (series[idx].effectiveUsage ?? 0) + eff;
        if (event.source === "web") {
          series[idx].webCopies = (series[idx].webCopies ?? 0) + 1;
          series[idx].webEffective = (series[idx].webEffective ?? 0) + eff;
        }
        if (event.source === "mcp") {
          series[idx].mcpGets = (series[idx].mcpGets ?? 0) + 1;
          series[idx].mcpEffective = (series[idx].mcpEffective ?? 0) + eff;
        }
      }
      const events = await this.prisma.pageViewEvent.findMany({
        where: { day: { gte: fromDay, lte: range.toDay } },
        select: { occurredAt: true, visitorMarker: true },
      });
      const visitors: Set<string>[] = buckets.map(() => new Set());
      for (const event of events) {
        const idx = bucketIndexForMs(buckets, event.occurredAt.getTime());
        if (idx < 0) continue;
        series[idx].pv = (series[idx].pv ?? 0) + 1;
        visitors[idx].add(event.visitorMarker);
      }
      series.forEach((point, i) => { point.uv = visitors[i].size; });
      for (let i = 0; i < series.length; i += 1) {
        const point = series[i];
        const day = resolved.get(buckets[i].startDay);
        if (!day) {
          point.pv = null; point.uv = null; point.rawUsage = null; point.effectiveUsage = null;
          point.webCopies = null; point.webEffective = null; point.mcpGets = null; point.mcpEffective = null;
          point.pvComplete = false; point.uvComplete = false; point.usageComplete = false;
          point.pvUnavailable = true; point.uvUnavailable = true; point.usageUnavailable = true;
          point.completeness = "unavailable";
          point.reasons = ["missing_detail"];
          point.messages = describeOverviewReasons(point.reasons, point.completeness);
          continue;
        }
        if (day.reasons.includes("uncollected")) {
          point.pv = null; point.uv = null; point.rawUsage = null; point.effectiveUsage = null;
          point.webCopies = null; point.webEffective = null; point.mcpGets = null; point.mcpEffective = null;
          point.pvComplete = false; point.uvComplete = false; point.usageComplete = false;
          point.pvUnavailable = true; point.uvUnavailable = true; point.usageUnavailable = true;
          point.completeness = "unavailable";
          point.sources = { pv: "none", uv: "none", usage: "none", web: "none", mcp: "none" };
          point.reasons = ["uncollected"];
          point.messages = describeOverviewReasons(point.reasons, point.completeness);
          continue;
        }
        if (day.hasHourlyDetail) {
          point.pvComplete = true; point.uvComplete = true; point.usageComplete = true;
          point.pvUnavailable = false; point.uvUnavailable = false; point.usageUnavailable = false;
          point.completeness = "complete";
          point.sources = { pv: "detail", uv: "detail", usage: "detail", web: "detail", mcp: "detail" };
          point.reasons = [];
          point.messages = describeOverviewReasons([], "complete");
          continue;
        }
        if (point.status === "collected") point.status = "partial";
        const reasons = new Set(day.reasons);
        reasons.add("hourly_detail_unavailable");
        const pvZero = day.pvComplete && day.pv === 0;
        if (pvZero) {
          point.pv = 0; point.uv = 0; point.pvComplete = true; point.uvComplete = true;
        } else {
          point.pv = null; point.uv = null; point.pvComplete = false; point.uvComplete = false;
        }
        const usageZero =
          day.usageComplete &&
          day.webRaw === 0 && day.webEffective === 0 && day.mcpRaw === 0 && day.mcpEffective === 0 &&
          day.rawUsage === 0 && day.effectiveUsage === 0;
        if (usageZero) {
          point.rawUsage = 0; point.effectiveUsage = 0;
          point.webCopies = 0; point.webEffective = 0; point.mcpGets = 0; point.mcpEffective = 0;
          point.usageComplete = true;
        } else {
          point.rawUsage = null; point.effectiveUsage = null;
          point.webCopies = null; point.webEffective = null; point.mcpGets = null; point.mcpEffective = null;
          point.usageComplete = false;
        }
        point.pvUnavailable = !point.pvComplete;
        point.uvUnavailable = !point.uvComplete;
        point.usageUnavailable = !point.usageComplete;
        const metricSource: OverviewMetricSource = "rollup";
        point.sources = {
          pv: pvZero ? metricSource : "none",
          uv: pvZero ? metricSource : "none",
          usage: usageZero ? metricSource : "none",
          web: usageZero ? metricSource : "none",
          mcp: usageZero ? metricSource : "none",
        };
        point.completeness = overviewCompleteness({
          pvComplete: point.pvComplete,
          uvComplete: point.uvComplete,
          usageComplete: point.usageComplete,
          pv: point.pv,
          rawUsage: point.rawUsage,
        });
        point.reasons = sortOverviewReasons(reasons);
        point.messages = describeOverviewReasons(point.reasons, point.completeness);
      }
    } else {
      const bucketUv = new Map<number, number>();
      if (granularity === "week") {
        const pageRows = await this.sql<{ w: Numeric; uv: Numeric }>(
          "SELECT ((day + 3) / 7) AS w, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY w",
          fromDay, range.toDay,
        );
        for (const row of pageRows) {
          const idx = bucketIndexForDay(buckets, toNum(row.w) * 7 - 3);
          if (idx >= 0) bucketUv.set(idx, toNum(row.uv));
        }
      } else if (granularity === "month") {
        const pageRows = await this.sql<{ m: string; uv: Numeric }>(
          "SELECT strftime('%Y-%m', day * 86400, 'unixepoch') AS m, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY m",
          fromDay, range.toDay,
        );
        for (const row of pageRows) {
          const idx = buckets.findIndex((bucket) => dayString(bucket.startDay).slice(0, 7) === row.m);
          if (idx >= 0) bucketUv.set(idx, toNum(row.uv));
        }
      }
      for (let i = 0; i < series.length; i += 1) {
        const point = series[i];
        const bucket = buckets[i];
        const endDayExclusive = beijingDay(bucket.endMs - 1) + 1;
        const days = (history?.days ?? []).filter(
          (day) => day.day >= fromDay && day.day <= range.toDay && day.day >= bucket.startDay && day.day < endDayExclusive,
        );
        const pv = nullableSum(days, (day) => day.pv);
        const webCopies = nullableSum(days, (day) => day.webRaw);
        const webEffective = nullableSum(days, (day) => day.webEffective);
        const mcpGets = nullableSum(days, (day) => day.mcpRaw);
        const mcpEffective = nullableSum(days, (day) => day.mcpEffective);
        const rawUsage = nullableSum(days, (day) => day.rawUsage);
        const effectiveUsage = nullableSum(days, (day) => day.effectiveUsage);
        let uv: number | null;
        if (granularity === "day") {
          uv = days.length > 0 ? days[0].uv : null;
        } else {
          const allUvKnown = days.length > 0 && days.every((day) => day.uv !== null);
          uv = allUvKnown ? (bucketUv.get(i) ?? 0) : null;
        }
        point.pv = pv;
        point.uv = uv;
        point.webCopies = webCopies;
        point.webEffective = webEffective;
        point.mcpGets = mcpGets;
        point.mcpEffective = mcpEffective;
        point.rawUsage = rawUsage;
        point.effectiveUsage = effectiveUsage;
        point.pvComplete = pv !== null;
        point.uvComplete = uv !== null;
        point.usageComplete =
          webCopies !== null && webEffective !== null && mcpGets !== null &&
          mcpEffective !== null && rawUsage !== null && effectiveUsage !== null;
        point.pvUnavailable = !point.pvComplete;
        point.uvUnavailable = !point.uvComplete;
        point.usageUnavailable = !point.usageComplete;
        const reasons = new Set(days.flatMap((day) => day.reasons));
        if (uv === null && pv !== null) reasons.add("uv_unavailable");
        point.reasons = sortOverviewReasons(reasons);
        point.sources = {
          pv: combinedSource(days.map((day) => day.pvSource), pv !== null),
          uv: uv === null ? "none" : combinedSource(days.map((day) => day.uvSource), true),
          usage: combinedSource(days.map((day) => day.usageSource), rawUsage !== null && effectiveUsage !== null),
          web: combinedSource(days.map((day) => day.webSource), webCopies !== null && webEffective !== null),
          mcp: combinedSource(days.map((day) => day.mcpSource), mcpGets !== null && mcpEffective !== null),
        };
        point.completeness = overviewCompleteness({
          pvComplete: point.pvComplete,
          uvComplete: point.uvComplete,
          usageComplete: point.usageComplete,
          pv,
          rawUsage,
        });
        point.messages = describeOverviewReasons(point.reasons, point.completeness);
      }
    }
    if (buckets.length > 0) {
      const users = await this.prisma.user.findMany({
        where: { createdAt: { gte: dayStartUtc(fromDay), lt: dayStartUtc(range.toDay + 1) } },
        select: { createdAt: true },
      });
      for (const user of users) {
        const idx = bucketIndexForMs(buckets, user.createdAt.getTime());
        if (idx >= 0) series[idx].newUsers += 1;
      }
    }
    for (const point of series) {
      if (point.status !== "uncollected") continue;
      point.pv = null; point.uv = null; point.rawUsage = null; point.effectiveUsage = null;
      point.webCopies = null; point.webEffective = null; point.mcpGets = null; point.mcpEffective = null;
      point.pvComplete = false; point.uvComplete = false; point.usageComplete = false;
      point.pvUnavailable = true; point.uvUnavailable = true; point.usageUnavailable = true;
      point.completeness = "unavailable";
      point.sources = { pv: "none", uv: "none", usage: "none", web: "none", mcp: "none" };
      point.reasons = sortOverviewReasons([...point.reasons, "uncollected"]);
      point.messages = describeOverviewReasons(point.reasons, point.completeness);
    }
    const totals = allUnavailable
      ? await this.unavailablePeriodMetrics(range, "collection_start_unavailable")
      : await this.periodMetrics(
          effectiveRange, history ?? undefined, collection?.day ?? null, collection?.source ?? null,
        );
    const hourlyReasons = granularity === "hour" && history?.days.some(
      (day) => day.hasTrustedRollup && !day.hasHourlyDetail,
    )
      ? ["hourly_detail_unavailable"]
      : [];
    const reasons = sortOverviewReasons([...totals.reasons, ...hourlyReasons]);
    const messages = describeOverviewReasons(reasons, totals.completeness);
    return {
      range: allUnavailable ? range : effectiveRange,
      collectionStart: collection ? { day: dayString(collection.day), source: collection.source } : null,
      granularity,
      trackingStartAt: starts.trackingStartAt,
      buckets: series,
      totals: {
        pv: totals.pv, uv: totals.uv, rawUsage: totals.rawUsage, effectiveUsage: totals.effectiveUsage,
        webCopies: totals.webRaw, webEffective: totals.webEffective, mcpGets: totals.mcpRaw, mcpEffective: totals.mcpEffective,
        newUsers: totals.newUsers,
        pvComplete: totals.pvComplete, uvComplete: totals.uvComplete, usageComplete: totals.usageComplete,
        pvUnavailable: totals.pvUnavailable, uvUnavailable: totals.uvUnavailable, usageUnavailable: totals.usageUnavailable,
        completeness: totals.completeness, sources: totals.sources, reasons: totals.reasons, messages: totals.messages,
      },
      completeness: totals.completeness,
      reasons,
      messages,
      updatedAt: new Date().toISOString(),
    };
  }

  async realtime() {
    const now = Date.now();
    const cut5 = new Date(now - 5 * 60 * 1000);
    const cut30 = new Date(now - 30 * 60 * 1000);
    const [active, pv30, web30, mcp30, recent] = await Promise.all([
      this.prisma.visitSession.findMany({ where: { lastActivityAt: { gte: cut5 } }, select: { visitorMarker: true }, distinct: ["visitorMarker"] }),
      this.prisma.pageViewEvent.count({ where: { occurredAt: { gte: cut30 } } }),
      this.prisma.usageEvent.count({ where: { occurredAt: { gte: cut30 }, source: "web" } }),
      this.prisma.usageEvent.count({ where: { occurredAt: { gte: cut30 }, source: "mcp" } }),
      this.prisma.usageEvent.findMany({ orderBy: { occurredAt: "desc" }, take: 10 }),
    ]);
    return {
      activeVisitors5m: active.length,
      pv30m: pv30,
      webCopies30m: web30,
      mcpGets30m: mcp30,
      recent: recent.map((event) => ({
        id: event.id, occurredAt: event.occurredAt.toISOString(), slug: event.slug, source: event.source,
        surface: event.surface, client: event.client, stack: event.stack, variant: event.variant, lang: event.lang,
        country: event.country, region: event.region, effective: event.effective, dedupReason: event.dedupReason,
        authenticated: event.authenticated,
      })),
      generatedAt: new Date(now).toISOString(),
    };
  }

  async usersSummary(rangeQuery: Record<string, unknown>) {
    assertKnownQuery(rangeQuery, ["range", "from", "to"]);
    const range = resolveRange(rangeQuery);
    const today = beijingDay(Date.now());
    // Prisma stores milliseconds, but older SQLite defaults can be UTC text.
    const createdDay = Prisma.sql`CAST((
      CASE WHEN typeof(createdAt) = 'text' THEN unixepoch(createdAt) * 1000 ELSE createdAt END
      + ${BEIJING_OFFSET_MS}) / ${DAY_MS} AS INTEGER)`;
    type DailyCount = { day: Numeric; total: Numeric };
    type AuthCount = { source: string; authenticated: Numeric; raw: Numeric; eff: Numeric };
    const [registrations, favorites, likes, authRows, activeRows, starts] = await Promise.all([
      this.prisma.$queryRaw<(DailyCount & { github: Numeric })[]>`
        SELECT ${createdDay} AS day, COUNT(*) AS total, COUNT(githubId) AS github
        FROM User GROUP BY day`,
      this.prisma.$queryRaw<DailyCount[]>`SELECT ${createdDay} AS day, COUNT(*) AS total FROM EffectFavorite GROUP BY day`,
      this.prisma.$queryRaw<DailyCount[]>`SELECT ${createdDay} AS day, COUNT(*) AS total FROM EffectLike GROUP BY day`,
      this.prisma.$queryRaw<AuthCount[]>`
        SELECT source, authenticated, COUNT(*) AS raw, SUM(effective) AS eff
        FROM UsageEvent WHERE day BETWEEN ${range.fromDay} AND ${range.toDay} GROUP BY source, authenticated`,
      this.prisma.$queryRaw<DailyCount[]>`
        SELECT day, COUNT(DISTINCT actorMarker) AS total
        FROM UsageEvent WHERE day BETWEEN ${range.fromDay} AND ${range.toDay}
        AND source = 'web' AND authenticated = 1 GROUP BY day`,
      this.trackingStarts(),
    ]);
    const byDay = (rows: DailyCount[]) => new Map(rows.map((row) => [toNum(row.day), toNum(row.total)]));
    const newByDay = byDay(registrations);
    const favByDay = byDay(favorites);
    const likeByDay = byDay(likes);
    const activeByDay = byDay(activeRows);
    const total = (rows: DailyCount[]) => rows.reduce((sum, row) => sum + toNum(row.total), 0);
    const registeredBetween = (from: number, to: number) => {
      let count = 0;
      for (const [day, n] of newByDay) if (day >= from && day <= to) count += n;
      return count;
    };
    const totalUsers = total(registrations);
    const newToday = newByDay.get(today) ?? 0;
    const new7d = registeredBetween(today - 6, today);
    const new30d = registeredBetween(today - 29, today);
    const github = registrations.reduce((sum, row) => sum + toNum(row.github), 0);
    const emailOnly = totalUsers - github;
    const rangeNewUsers = registeredBetween(range.fromDay, range.toDay);
    const prevRangeNewUsers = range.prevFromDay !== null && range.prevToDay !== null
      ? registeredBetween(range.prevFromDay, range.prevToDay) : null;
    const split = (rows: AuthCount[]) => {
      let authRaw = 0, authEff = 0, guestRaw = 0, guestEff = 0;
      for (const row of rows) {
        if (toNum(row.authenticated) === 1) { authRaw += toNum(row.raw); authEff += toNum(row.eff); }
        else { guestRaw += toNum(row.raw); guestEff += toNum(row.eff); }
      }
      return {
        authenticated: { raw: authRaw, effective: authEff }, guest: { raw: guestRaw, effective: guestEff },
        authenticatedRatio: ratio(authRaw, authRaw + guestRaw), guestRatio: ratio(guestRaw, authRaw + guestRaw),
      };
    };
    const usageByAuth = split(authRows);
    const webUsageByAuth = split(authRows.filter((row) => row.source === "web"));
    const series: { day: string; dayNumber: number; newUsers: number; activeUsers: number; favoritesAdded: number; likesAdded: number }[] = [];
    for (let day = range.fromDay; day <= range.toDay; day++) {
      series.push({
        day: dayString(day), dayNumber: day,
        newUsers: newByDay.get(day) ?? 0, activeUsers: activeByDay.get(day) ?? 0,
        favoritesAdded: favByDay.get(day) ?? 0, likesAdded: likeByDay.get(day) ?? 0,
      });
    }
    return {
      range,
      totals: {
        totalUsers, newToday, new7d, new30d, rangeNewUsers, prevRangeNewUsers,
        github, emailOnly, githubRatio: ratio(github, totalUsers), emailRatio: ratio(emailOnly, totalUsers),
        favorites: total(favorites), likes: total(likes),
      },
      providers: { github, email: emailOnly, githubRatio: ratio(github, totalUsers), emailRatio: ratio(emailOnly, totalUsers) },
      usageByAuth, webUsageByAuth,
      series,
      registeredSince: starts.registeredSince,
      trackingStartAt: starts.usageDetailStartAt,
      notes: {
        activeUsers: "Logged-in accounts with at least one web prompt copy on that Beijing day. MCP usage is not linked to accounts.",
        registeredSince: "Account creation timestamps are available for all accounts. Favorites and likes trends cover rows that still exist in the database.",
      },
      updatedAt: new Date().toISOString(),
    };
  }

  async stacks(rangeQuery: Record<string, unknown>) {
    const report = await loadStackCombos(this.prisma, rangeQuery);
    const stackMap = new Map<string, { stack: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number; raw: number; effective: number }>();
    const variantMap = new Map<string, { variant: string; raw: number; effective: number }>();
    const langMap = new Map<string, { lang: string; raw: number; effective: number }>();
    for (const row of report.combos) {
      const { raw, effective: eff } = row;
      const stack = stackMap.get(row.stack) ?? { stack: row.stack, webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0, raw: 0, effective: 0 };
      stack.raw += raw; stack.effective += eff;
      if (row.source === "web") { stack.webRaw += raw; stack.webEffective += eff; }
      else if (row.source === "mcp") { stack.mcpRaw += raw; stack.mcpEffective += eff; }
      stackMap.set(row.stack, stack);
      const variant = variantMap.get(row.variant) ?? { variant: row.variant, raw: 0, effective: 0 };
      variant.raw += raw; variant.effective += eff; variantMap.set(row.variant, variant);
      const lang = langMap.get(row.lang) ?? { lang: row.lang, raw: 0, effective: 0 };
      lang.raw += raw; lang.effective += eff; langMap.set(row.lang, lang);
    }
    const byRaw = <T extends { raw: number }>(a: T, b: T) => b.raw - a.raw;
    const starts = await this.trackingStarts();
    return {
      ...report,
      stacks: [...stackMap.values()].sort(byRaw),
      variants: [...variantMap.values()].sort(byRaw),
      langs: [...langMap.values()].sort(byRaw),
      trackingStartAt: starts.usageDetailStartAt,
      updatedAt: new Date().toISOString(),
    };
  }

  async system() {
    const starts = await this.trackingStarts();
    const today = beijingDay(Date.now());
    const cutoff = today - 89;
    const [usageCount, pvCount, mcpCount, sessionCount, usageOld, pvOld, mcpOld,
      sessionsOld, growthOld, accountOld, visitorOld, signupOld, lastRun, pcRows, psRows] = await Promise.all([
      this.prisma.usageEvent.count(),
      this.prisma.pageViewEvent.count(),
      this.prisma.mcpCallEvent.count(),
      this.prisma.visitSession.count(),
      this.prisma.usageEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.pageViewEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.mcpCallEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.visitSession.count({ where: { lastActivityAt: { lt: dayStartUtc(cutoff) } } }),
      this.prisma.growthEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.accountEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.visitorAttribution.count({ where: { firstDay: { lt: cutoff } } }),
      this.prisma.userAttribution.count({ where: { signupDay: { lt: cutoff } } }),
      this.prisma.dailyMetric.findFirst({
        where: { scope: "maintenance", metric: "pruned" },
        orderBy: { updatedAt: "desc" }, select: { updatedAt: true, value: true },
      }),
      this.sql<{ page_count: Numeric }>("PRAGMA page_count"),
      this.sql<{ page_size: Numeric }>("PRAGMA page_size"),
    ]);
    const dbSizeBytes = toNum(pcRows[0]?.page_count) * toNum(psRows[0]?.page_size);
    return {
      starts,
      counts: { usageEvents: usageCount, pageViewEvents: pvCount, mcpCallEvents: mcpCount, visitSessions: sessionCount },
      oldest: {
        usageEvent: starts.usageDetailStartAt,
        pageViewEvent: starts.pageViewDetailStartAt,
        mcpCallEvent: starts.mcpCallDetailStartAt,
      },
      retention: {
        usageDetailDays: 90,
        pageViewDetailDays: 90,
        mcpCallDetailDays: 90,
        sessionDays: 90,
        dailyAggregates: "DailyMetric, PromptCopy, McpPromptUse",
        pendingPrune: {
          usageEvents: usageOld, pageViewEvents: pvOld, mcpCallEvents: mcpOld, visitSessions: sessionsOld,
          growthEvents: growthOld, accountEvents: accountOld, visitorAttribution: visitorOld, userAttribution: signupOld,
        },
        lastRun: lastRun ? { finishedAt: lastRun.updatedAt.toISOString(), mode: "prune", removed: lastRun.value } : null,
        automaticPrune: process.env.ANALYTICS_MAINTENANCE_SCHEDULED === "true",
        maintenance: "Scheduled maintenance: deploy/feelcurve-analytics-maintenance.timer runs scripts/analytics-maintenance.cjs --prune --yes daily. The script verifies rollup coverage before deleting detail rows older than 90 days. Set ANALYTICS_MAINTENANCE_SCHEDULED=true only after installing the timer. Run without --prune for a read-only report; PromptCopy, McpPromptUse and DailyMetric are never deleted.",
      },
      database: { sizeBytes: dbSizeBytes },
      updatedAt: new Date().toISOString(),
    };
  }
}
