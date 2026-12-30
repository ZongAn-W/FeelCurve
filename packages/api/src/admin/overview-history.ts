import type { PrismaService } from "../prisma/prisma.service";
import { beijingDay, dayString } from "../analytics/time";
import { toNum, type Numeric } from "./shared";

/**
 * A resolved daily total. "detail" means the number was read from the retained
 * event detail, "rollup" means it was read from a trusted DailyMetric summary,
 * "mixed" means a range/day combines both, "none" means no trustworthy value.
 * "cumulative" is only used for all-time usage counters in the admin overview.
 */
export type OverviewMetricSource = "detail" | "rollup" | "mixed" | "none" | "cumulative";

export type OverviewCompleteness = "complete" | "partial" | "unavailable";

export type OverviewMessage = {
  zh: string;
  en: string;
};

export type OverviewDayResult = {
  day: number;
  dayString: string;
  pv: number | null;
  uv: number | null;
  webRaw: number | null;
  webEffective: number | null;
  mcpRaw: number | null;
  mcpEffective: number | null;
  rawUsage: number | null;
  effectiveUsage: number | null;
  pvComplete: boolean;
  uvComplete: boolean;
  usageComplete: boolean;
  pvSource: OverviewMetricSource;
  uvSource: OverviewMetricSource;
  webSource: OverviewMetricSource;
  mcpSource: OverviewMetricSource;
  usageSource: OverviewMetricSource;
  reasons: string[];
  messages: OverviewMessage;
  completeness: OverviewCompleteness;
  /**
   * Coverage facts for downstream range/granularity decisions (B3).
   * hasDetail: retained day whose values all come from complete event detail.
   * hasTrustedRollup: rollup done and observedThrough proves a full-day summary.
   * hasHourlyDetail: retained day with complete detail, so hourly buckets are valid.
   */
  hasDetail: boolean;
  hasTrustedRollup: boolean;
  hasHourlyDetail: boolean;
  archived: boolean;
  rollupDone: boolean;
  observedThrough: number | null;
  legacySummary: boolean;
  detail: {
    pv: number;
    uv: number;
    webRaw: number;
    webEffective: number;
    mcpRaw: number;
    mcpEffective: number;
    rows: number;
  };
  summary: {
    pv: number;
    webRaw: number;
    webEffective: number;
    mcpRaw: number | null;
    mcpEffective: number | null;
    complete: boolean;
    fullDay: boolean;
    observedThrough: number | null;
  } | null;
};

export type OverviewTotals = {
  pv: number | null;
  uv: number | null;
  webRaw: number | null;
  webEffective: number | null;
  mcpRaw: number | null;
  mcpEffective: number | null;
  rawUsage: number | null;
  effectiveUsage: number | null;
  pvComplete: boolean;
  uvComplete: boolean;
  usageComplete: boolean;
  pvUnavailable: boolean;
  uvUnavailable: boolean;
  usageUnavailable: boolean;
  completeness: OverviewCompleteness;
  sources: {
    pv: OverviewMetricSource;
    uv: OverviewMetricSource;
    usage: OverviewMetricSource;
    web: OverviewMetricSource;
    mcp: OverviewMetricSource;
  };
  reasons: string[];
  messages: OverviewMessage;
};

export type OverviewCoverage = {
  from: number;
  to: number;
  days: number;
  detailDays: number;
  hourlyDetailDays: number;
  trustedRollupDays: number;
  rollupDoneDays: number;
  missingDays: number[];
  incompleteDays: number[];
  firstCoveredDay: number | null;
  firstDetailDay: number | null;
  firstTrustedRollupDay: number | null;
  firstRollupDay: number | null;
};

export type OverviewHistoryResult = {
  days: OverviewDayResult[];
  totals: OverviewTotals;
  coverage: OverviewCoverage;
  retentionStartDay: number;
};

type DetailRow = {
  day: Numeric;
  pv: Numeric;
  uv: Numeric;
  webRaw: Numeric;
  webEffective: Numeric;
  mcpRaw: Numeric;
  mcpEffective: Numeric;
  hasPages: Numeric;
  hasUsage: Numeric;
};

type MetricRow = {
  day: Numeric;
  done: Numeric | null;
  observed: Numeric | null;
  overviewComplete: Numeric | null;
  pv: Numeric | null;
  webRaw: Numeric | null;
  webEffective: Numeric | null;
  mcpRaw: Numeric | null;
  mcpEffective: Numeric | null;
};

const REASON_ORDER = [
  "missing_archive",
  "missing_detail",
  "partial_rollup",
  "legacy_rollup",
  "detail_mismatch",
  "uv_unavailable",
  "hourly_detail_unavailable",
  "collection_start_unavailable",
  "uncollected",
  "comparison_unavailable",
];

const REASON_TEXT: Record<string, OverviewMessage> = {
  missing_archive: {
    zh: "部分历史日期缺少可信的每日汇总。",
    en: "Some older days have no trusted daily summary.",
  },
  missing_detail: {
    zh: "部分保留期内的日期缺少访问明细，也没有可信汇总。",
    en: "Some recent days have no visit detail and no trusted summary.",
  },
  partial_rollup: {
    zh: "部分日期只有当日中途生成的汇总，无法证明全天完整。",
    en: "Some days only have a summary generated during that day, so the full day cannot be verified.",
  },
  legacy_rollup: {
    zh: "部分旧版汇总没有记录 MCP 获取次数，使用总量无法还原。",
    en: "Some legacy summaries did not record MCP fetches, so total usage cannot be reconstructed.",
  },
  detail_mismatch: {
    zh: "部分日期的访问明细少于每日汇总，已采用可信汇总或标记缺失。",
    en: "Some days have less detail than their daily summary; the trusted summary is used or the value is marked unavailable.",
  },
  uv_unavailable: {
    zh: "只有每日汇总的日期无法还原跨日独立访客。",
    en: "Days that only have a daily summary cannot provide cross-day unique visitors.",
  },
  hourly_detail_unavailable: {
    zh: "所选日期只有每日汇总，没有小时明细。",
    en: "Some selected days have only daily summaries, not hourly detail.",
  },
  collection_start_unavailable: {
    zh: "无法确认可信的采集起点，全部时间范围的数据不可用。",
    en: "The trusted collection start cannot be confirmed, so all-time data is unavailable.",
  },
  uncollected: {
    zh: "所选时段尚未开始采集。",
    en: "The selected time has not been collected yet.",
  },
  comparison_unavailable: {
    zh: "上期或本期数据不完整，无法比较。",
    en: "The previous or current period is incomplete, so the comparison is unavailable.",
  },
};

export function sortOverviewReasons(reasons: Iterable<string>): string[] {
  const set = new Set(reasons);
  const ordered = REASON_ORDER.filter((reason) => set.has(reason));
  for (const reason of set) {
    if (!REASON_ORDER.includes(reason)) ordered.push(reason);
  }
  return ordered;
}

export function describeOverviewReasons(
  reasons: Iterable<string>,
  completeness: OverviewCompleteness,
): OverviewMessage {
  const ordered = sortOverviewReasons(reasons);
  if (ordered.length === 0) {
    if (completeness === "complete") {
      return { zh: "所选日期数据完整。", en: "All days in this range are complete." };
    }
    if (completeness === "partial") {
      return { zh: "部分指标无法确认。", en: "Some metrics cannot be confirmed." };
    }
    return { zh: "所选日期没有可确认的统计数据。", en: "No statistics can be confirmed for the selected days." };
  }
  const parts = ordered.map((reason) => REASON_TEXT[reason]).filter(Boolean);
  return {
    zh: parts.map((part) => part.zh).join(""),
    en: parts.map((part) => part.en).join(" "),
  };
}

export function overviewCompleteness(input: {
  pvComplete: boolean;
  uvComplete: boolean;
  usageComplete: boolean;
  pv: number | null;
  rawUsage: number | null;
}): OverviewCompleteness {
  if (input.pvComplete && input.uvComplete && input.usageComplete && input.pv !== null && input.rawUsage !== null) {
    return "complete";
  }
  if (input.pv === null && input.rawUsage === null) return "unavailable";
  return "partial";
}

function numberOrNull(value: Numeric | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  return toNum(value);
}

type ResolvedValue = {
  value: number | null;
  source: OverviewMetricSource;
  reasons: string[];
};

type ResolveContext = {
  retained: boolean;
  detailTrusted: boolean;
  rollupDone: boolean;
  archiveKnown: boolean;
  archiveFullDay: boolean;
  legacySummary: boolean;
  hasEvents: boolean;
  trustedZero: boolean;
};

function resolveValue(
  detailValue: number,
  archiveValue: number | null,
  context: ResolveContext,
): ResolvedValue {
  const {
    retained,
    detailTrusted,
    rollupDone,
    archiveKnown,
    archiveFullDay,
    legacySummary,
    hasEvents,
    trustedZero,
  } = context;

  if (!retained) {
    if (rollupDone && archiveKnown) {
      if (archiveFullDay) {
        const archived = archiveValue ?? 0;
        if (detailValue > archived) {
          return { value: detailValue, source: "detail", reasons: [] };
        }
        // Archived detail is expected to be gone or partial; only the full-day
        // summary can prove the day. Do not report the expected gap as a mismatch.
        return { value: archived, source: "rollup", reasons: [] };
      }
      return { value: null, source: "none", reasons: ["partial_rollup"] };
    }
    if (rollupDone && legacySummary) {
      return { value: null, source: "none", reasons: ["legacy_rollup"] };
    }
    return { value: null, source: "none", reasons: ["missing_archive"] };
  }

  if (!detailTrusted) {
    // No event rows prove this metric. A completed summary with a closed
    // observation window may still prove the day; a partial or legacy-only
    // summary cannot turn the missing detail into zero.
    if (rollupDone && archiveKnown) {
      if (archiveFullDay) {
        return {
          value: archiveValue ?? 0,
          source: "rollup",
          reasons: legacySummary ? ["detail_mismatch", "legacy_rollup"] : ["detail_mismatch"],
        };
      }
      const reasons = ["detail_mismatch", "partial_rollup"];
      if (legacySummary) reasons.push("legacy_rollup");
      return { value: null, source: "none", reasons };
    }
    if (rollupDone && legacySummary) {
      return { value: null, source: "none", reasons: ["legacy_rollup"] };
    }
    return { value: null, source: "none", reasons: ["missing_detail"] };
  }

  if (rollupDone && archiveKnown) {
    const archived = archiveValue ?? 0;
    if (!hasEvents && !trustedZero && archiveFullDay) {
      // No event row exists and no collection marker proves the empty day.
      // The completed summary, not the empty detail table, is the source.
      return {
        value: archived,
        source: "rollup",
        reasons: archived > 0 ? ["detail_mismatch"] : [],
      };
    }
    if (detailValue < archived) {
      if (archiveFullDay) {
        return { value: archived, source: "rollup", reasons: ["detail_mismatch"] };
      }
      return { value: null, source: "none", reasons: ["detail_mismatch", "partial_rollup"] };
    }
    return { value: detailValue, source: "detail", reasons: [] };
  }

  if (rollupDone && legacySummary) {
    // The legacy summary has no MCP reference. Retained MCP rows (or today's
    // live detail) are still usable; an empty legacy day cannot prove a zero.
    return { value: detailValue, source: "detail", reasons: [] };
  }

  return { value: detailValue, source: "detail", reasons: [] };
}

function mergeSources(sources: OverviewMetricSource[], available: boolean): OverviewMetricSource {
  if (!available) return "none";
  const concrete = sources.filter((source) => source !== "none");
  if (concrete.length === 0) return "none";
  const unique = new Set(concrete);
  if (unique.size === 1) return concrete[0];
  return "mixed";
}

function combineDaySources(
  first: OverviewMetricSource,
  second: OverviewMetricSource,
  available: boolean,
): OverviewMetricSource {
  return mergeSources([first, second], available);
}

function aggregateTotals(days: OverviewDayResult[], rangeUv: number | null): OverviewTotals {
  const sum = (pick: (day: OverviewDayResult) => number | null): number | null => {
    if (days.length === 0) return 0;
    let total = 0;
    for (const day of days) {
      const value = pick(day);
      if (value === null) return null;
      total += value;
    }
    return total;
  };

  const pv = sum((day) => day.pv);
  const webRaw = sum((day) => day.webRaw);
  const webEffective = sum((day) => day.webEffective);
  const mcpRaw = sum((day) => day.mcpRaw);
  const mcpEffective = sum((day) => day.mcpEffective);
  const rawUsage = sum((day) => day.rawUsage);
  const effectiveUsage = sum((day) => day.effectiveUsage);
  const uvComplete = days.length === 0 ? true : days.every((day) => day.uvComplete) && rangeUv !== null;
  const uv = uvComplete ? (days.length === 0 ? 0 : rangeUv) : null;
  const pvComplete = pv !== null;
  const usageComplete =
    webRaw !== null &&
    webEffective !== null &&
    mcpRaw !== null &&
    mcpEffective !== null &&
    rawUsage !== null &&
    effectiveUsage !== null;

  const reasons = sortOverviewReasons(days.flatMap((day) => day.reasons));
  const pvSource = mergeSources(
    days.map((day) => day.pvSource),
    pv !== null,
  );
  const webSource = mergeSources(
    days.map((day) => day.webSource),
    webRaw !== null && webEffective !== null,
  );
  const mcpSource = mergeSources(
    days.map((day) => day.mcpSource),
    mcpRaw !== null && mcpEffective !== null,
  );
  const usageSource = mergeSources(
    days.map((day) => day.usageSource),
    rawUsage !== null && effectiveUsage !== null,
  );
  const uvSource: OverviewMetricSource =
    uv === null ? "none" : mergeSources(days.map((day) => day.uvSource), true);
  const completeness = overviewCompleteness({ pvComplete, uvComplete, usageComplete, pv, rawUsage });
  return {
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
    sources: { pv: pvSource, uv: uvSource, usage: usageSource, web: webSource, mcp: mcpSource },
    reasons,
    messages: describeOverviewReasons(reasons, completeness),
  };
}

/**
 * Resolve daily PV, UV and usage for every day in [from, to].
 *
 * Detail is the source of truth inside the 90-day retention window unless a
 * trusted full-day rollup proves that the detail is missing. Archived days
 * require a done rollup (and observedThrough must be after the day, when
 * recorded). Legacy summaries expose PV/web usage but never MCP usage or UV.
 * A day that cannot be verified stays null; missing is never treated as zero.
 */
export async function overviewHistory(
  db: PrismaService,
  from: number,
  to: number,
  collectionStartDay: number | null = null,
  collectionStartSource: "marker" | "archive" | null = null,
): Promise<OverviewHistoryResult> {
  const nowDay = beijingDay(Date.now());
  const start = Math.min(from, to);
  const end = Math.min(to, nowDay);
  const retentionStartDay = nowDay - 89;
  const coverageBase: OverviewCoverage = {
    from: start,
    to: end,
    days: 0,
    detailDays: 0,
    hourlyDetailDays: 0,
    trustedRollupDays: 0,
    rollupDoneDays: 0,
    missingDays: [],
    incompleteDays: [],
    firstCoveredDay: null,
    firstDetailDay: null,
    firstTrustedRollupDay: null,
    firstRollupDay: null,
  };

  if (start > end) {
    return {
      days: [],
      totals: aggregateTotals([], 0),
      coverage: coverageBase,
      retentionStartDay,
    };
  }

  const detailQuery = `
    WITH pages AS (
      SELECT day, COUNT(*) AS pv, COUNT(DISTINCT "visitorMarker") AS uv
      FROM "PageViewEvent"
      WHERE day BETWEEN ? AND ?
      GROUP BY day
    ),
    usage AS (
      SELECT day,
        SUM(CASE WHEN source = 'web' THEN 1 ELSE 0 END) AS "webRaw",
        SUM(CASE WHEN source = 'web' AND effective = 1 THEN 1 ELSE 0 END) AS "webEffective",
        SUM(CASE WHEN source = 'mcp' THEN 1 ELSE 0 END) AS "mcpRaw",
        SUM(CASE WHEN source = 'mcp' AND effective = 1 THEN 1 ELSE 0 END) AS "mcpEffective"
      FROM "UsageEvent"
      WHERE day BETWEEN ? AND ?
      GROUP BY day
    )
    SELECT d.day AS day,
      COALESCE(p.pv, 0) AS pv,
      COALESCE(p.uv, 0) AS uv,
      COALESCE(u."webRaw", 0) AS "webRaw",
      COALESCE(u."webEffective", 0) AS "webEffective",
      COALESCE(u."mcpRaw", 0) AS "mcpRaw",
      COALESCE(u."mcpEffective", 0) AS "mcpEffective",
      CASE WHEN p.day IS NULL THEN 0 ELSE 1 END AS "hasPages",
      CASE WHEN u.day IS NULL THEN 0 ELSE 1 END AS "hasUsage"
    FROM (
      SELECT day FROM pages
      UNION
      SELECT day FROM usage
    ) d
    LEFT JOIN pages p ON p.day = d.day
    LEFT JOIN usage u ON u.day = d.day
  `;
  const detailRows = await db.$queryRawUnsafe<DetailRow[]>(detailQuery, start, end, start, end);
  const metricRows = await db.$queryRawUnsafe<MetricRow[]>(
    `
    SELECT day,
      MAX(CASE WHEN scope = 'rollup' AND metric = 'done' THEN value ELSE 0 END) AS done,
      MAX(CASE WHEN scope = 'rollup' AND metric = 'observedThrough' THEN value END) AS observed,
      MAX(CASE WHEN scope = 'overview' AND metric = 'complete' THEN value ELSE 0 END) AS "overviewComplete",
      SUM(CASE WHEN scope = 'traffic' AND metric = 'pv' THEN value ELSE 0 END) AS pv,
      SUM(CASE WHEN scope = 'usage' AND metric = 'rawCopies' THEN value ELSE 0 END) AS "webRaw",
      SUM(CASE WHEN scope = 'usage' AND metric = 'effectiveCopies' THEN value ELSE 0 END) AS "webEffective",
      SUM(CASE WHEN scope = 'overview' AND metric = 'mcpRaw' THEN value ELSE 0 END) AS "mcpRaw",
      SUM(CASE WHEN scope = 'overview' AND metric = 'mcpEffective' THEN value ELSE 0 END) AS "mcpEffective"
    FROM "DailyMetric"
    WHERE day BETWEEN ? AND ?
      AND scope IN ('traffic', 'usage', 'overview', 'rollup')
    GROUP BY day
    `,
    start,
    end,
  );

  const detailByDay = new Map<number, DetailRow>();
  for (const row of detailRows) detailByDay.set(toNum(row.day), row);
  const metricByDay = new Map<number, MetricRow>();
  for (const row of metricRows) metricByDay.set(toNum(row.day), row);

  const days: OverviewDayResult[] = [];
  for (let day = start; day <= end; day += 1) {
    const archived = day < retentionStartDay;
    const retained = !archived;
    if (collectionStartSource === "marker" && collectionStartDay !== null && day < collectionStartDay) {
      const reasons = ["uncollected"];
      days.push({
        day,
        dayString: dayString(day),
        pv: null,
        uv: null,
        webRaw: null,
        webEffective: null,
        mcpRaw: null,
        mcpEffective: null,
        rawUsage: null,
        effectiveUsage: null,
        pvComplete: false,
        uvComplete: false,
        usageComplete: false,
        pvSource: "none",
        uvSource: "none",
        webSource: "none",
        mcpSource: "none",
        usageSource: "none",
        reasons,
        messages: describeOverviewReasons(reasons, "unavailable"),
        completeness: "unavailable",
        hasDetail: false,
        hasTrustedRollup: false,
        hasHourlyDetail: false,
        archived,
        rollupDone: false,
        observedThrough: null,
        legacySummary: false,
        detail: { pv: 0, uv: 0, webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0, rows: 0 },
        summary: null,
      });
      continue;
    }
    const detailRow = detailByDay.get(day);
    const pvDetail = detailRow ? toNum(detailRow.pv) : 0;
    const uvDetail = detailRow ? toNum(detailRow.uv) : 0;
    const webRawDetail = detailRow ? toNum(detailRow.webRaw) : 0;
    const webEffectiveDetail = detailRow ? toNum(detailRow.webEffective) : 0;
    const mcpRawDetail = detailRow ? toNum(detailRow.mcpRaw) : 0;
    const mcpEffectiveDetail = detailRow ? toNum(detailRow.mcpEffective) : 0;
    const hasPageEvents = Boolean(detailRow && toNum(detailRow.hasPages) > 0);
    const hasUsageEvents = Boolean(detailRow && toNum(detailRow.hasUsage) > 0);
    const hasDetailRows = hasPageEvents || hasUsageEvents;
    const metric = metricByDay.get(day);
    const rollupDone = Boolean(metric && toNum(metric.done ?? 0) === 1);
    const observedThrough =
      metric && metric.observed !== null && metric.observed !== undefined ? toNum(metric.observed) : null;
    const overviewComplete = Boolean(metric && toNum(metric.overviewComplete ?? 0) === 1);
    const legacySummary = rollupDone && !overviewComplete;
    const fullDay = rollupDone && (observedThrough === null || observedThrough > day);
    const archiveKnownPv = rollupDone;
    const archiveKnownWeb = rollupDone;
    const archiveKnownMcp = rollupDone && overviewComplete;
    const archivePv = rollupDone ? toNum(metric?.pv ?? 0) : null;
    const archiveWebRaw = rollupDone ? toNum(metric?.webRaw ?? 0) : null;
    const archiveWebEffective = rollupDone ? toNum(metric?.webEffective ?? 0) : null;
    const archiveMcpRaw = archiveKnownMcp ? toNum(metric?.mcpRaw ?? 0) : null;
    const archiveMcpEffective = archiveKnownMcp ? toNum(metric?.mcpEffective ?? 0) : null;
    // A trusted collection start turns an empty retained day into a real zero.
    // Without one, an empty retained day may be legacy data whose detail was
    // never collected, so it must stay unavailable until a summary proves it.
    const trustedZero = retained && collectionStartDay !== null && day >= collectionStartDay;

    const reasons = new Set<string>();
    const pvResolved = resolveValue(pvDetail, archivePv, {
      retained,
      detailTrusted: retained && (hasPageEvents || trustedZero || (rollupDone && archiveKnownPv && fullDay)),
      rollupDone,
      archiveKnown: archiveKnownPv,
      archiveFullDay: fullDay,
      legacySummary,
      hasEvents: hasPageEvents,
      trustedZero,
    });
    const webRawResolved = resolveValue(webRawDetail, archiveWebRaw, {
      retained,
      detailTrusted: retained && (hasUsageEvents || trustedZero || (rollupDone && archiveKnownWeb && fullDay)),
      rollupDone,
      archiveKnown: archiveKnownWeb,
      archiveFullDay: fullDay,
      legacySummary,
      hasEvents: hasUsageEvents,
      trustedZero,
    });
    const webEffectiveResolved = resolveValue(webEffectiveDetail, archiveWebEffective, {
      retained,
      detailTrusted: retained && (hasUsageEvents || trustedZero || (rollupDone && archiveKnownWeb && fullDay)),
      rollupDone,
      archiveKnown: archiveKnownWeb,
      archiveFullDay: fullDay,
      legacySummary,
      hasEvents: hasUsageEvents,
      trustedZero,
    });
    const mcpDetailTrusted =
      retained && (
        mcpRawDetail > 0 ||
        mcpEffectiveDetail > 0 ||
        (!rollupDone && trustedZero) ||
        (rollupDone && overviewComplete && (trustedZero || fullDay))
      );
    const mcpRawResolved = resolveValue(mcpRawDetail, archiveMcpRaw, {
      retained,
      detailTrusted: mcpDetailTrusted,
      rollupDone,
      archiveKnown: archiveKnownMcp,
      archiveFullDay: fullDay,
      legacySummary,
      hasEvents: hasUsageEvents,
      trustedZero,
    });
    const mcpEffectiveResolved = resolveValue(mcpEffectiveDetail, archiveMcpEffective, {
      retained,
      detailTrusted: mcpDetailTrusted,
      rollupDone,
      archiveKnown: archiveKnownMcp,
      archiveFullDay: fullDay,
      legacySummary,
      hasEvents: hasUsageEvents,
      trustedZero,
    });
    for (const resolved of [
      pvResolved,
      webRawResolved,
      webEffectiveResolved,
      mcpRawResolved,
      mcpEffectiveResolved,
    ]) {
      for (const reason of resolved.reasons) reasons.add(reason);
    }

    const pv = pvResolved.value;
    const webRaw = webRawResolved.value;
    const webEffective = webEffectiveResolved.value;
    const mcpRaw = mcpRawResolved.value;
    const mcpEffective = mcpEffectiveResolved.value;
    const rawUsage = webRaw !== null && mcpRaw !== null ? webRaw + mcpRaw : null;
    const effectiveUsage =
      webEffective !== null && mcpEffective !== null ? webEffective + mcpEffective : null;
    const usageComplete =
      webRaw !== null &&
      webEffective !== null &&
      mcpRaw !== null &&
      mcpEffective !== null &&
      rawUsage !== null &&
      effectiveUsage !== null;

    let uv: number | null = null;
    let uvSource: OverviewMetricSource = "none";
    if (pv !== null) {
      if (retained) {
        if (pvResolved.source === "detail") {
          uv = uvDetail;
          uvSource = "detail";
        } else if (pvResolved.source === "rollup" && pv === 0) {
          uv = 0;
          uvSource = "rollup";
        }
      } else if (pv === 0) {
        uv = 0;
        uvSource = "rollup";
      }
    }
    if (uv === null && pv !== null) reasons.add("uv_unavailable");
    const uvComplete = uv !== null;

    const pvSource: OverviewMetricSource = pv === null ? "none" : pvResolved.source;
    const webSource = combineDaySources(
      webRawResolved.source === "none" ? "none" : webRawResolved.source,
      webEffectiveResolved.source === "none" ? "none" : webEffectiveResolved.source,
      webRaw !== null && webEffective !== null,
    );
    const mcpSource = combineDaySources(
      mcpRawResolved.source === "none" ? "none" : mcpRawResolved.source,
      mcpEffectiveResolved.source === "none" ? "none" : mcpEffectiveResolved.source,
      mcpRaw !== null && mcpEffective !== null,
    );
    const usageSource = mergeSources(
      [webSource, mcpSource],
      rawUsage !== null && effectiveUsage !== null,
    );
    const pvComplete = pv !== null;
    const completeness = overviewCompleteness({
      pvComplete,
      uvComplete,
      usageComplete,
      pv,
      rawUsage,
    });
    const hasDetail =
      retained &&
      hasDetailRows &&
      pvComplete &&
      usageComplete &&
      pvSource === "detail" &&
      webSource === "detail" &&
      mcpSource === "detail" &&
      usageSource === "detail";
    const sortedReasons = sortOverviewReasons(reasons);
    days.push({
      day,
      dayString: dayString(day),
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
      pvSource,
      uvSource,
      webSource,
      mcpSource,
      usageSource,
      reasons: sortedReasons,
      messages: describeOverviewReasons(sortedReasons, completeness),
      completeness,
      hasDetail,
      hasTrustedRollup: rollupDone && fullDay,
      hasHourlyDetail: hasDetail,
      archived,
      rollupDone,
      observedThrough,
      legacySummary,
      detail: {
        pv: pvDetail,
        uv: uvDetail,
        webRaw: webRawDetail,
        webEffective: webEffectiveDetail,
        mcpRaw: mcpRawDetail,
        mcpEffective: mcpEffectiveDetail,
        rows: hasDetailRows ? 1 : 0,
      },
      summary: rollupDone
        ? {
            pv: archivePv ?? 0,
            webRaw: archiveWebRaw ?? 0,
            webEffective: archiveWebEffective ?? 0,
            mcpRaw: archiveMcpRaw,
            mcpEffective: archiveMcpEffective,
            complete: overviewComplete,
            fullDay,
            observedThrough,
          }
        : null,
    });
  }

  const allUvKnown = days.length > 0 && days.every((day) => day.uvComplete && day.uv !== null);
  let rangeUv: number | null = null;
  if (allUvKnown) {
    const rows = await db.$queryRawUnsafe<{ uv: Numeric }[]>(
      `SELECT COUNT(DISTINCT "visitorMarker") AS uv FROM "PageViewEvent" WHERE day BETWEEN ? AND ?`,
      start,
      end,
    );
    rangeUv = toNum(rows[0]?.uv ?? 0);
  } else if (days.length === 0) {
    rangeUv = 0;
  }
  const totals = aggregateTotals(days, rangeUv);

  const firstBy = (predicate: (day: OverviewDayResult) => boolean): number | null => {
    const found = days.find(predicate);
    return found ? found.day : null;
  };
  const coverage: OverviewCoverage = {
    from: start,
    to: end,
    days: days.length,
    detailDays: days.filter((day) => day.hasDetail).length,
    hourlyDetailDays: days.filter((day) => day.hasHourlyDetail).length,
    trustedRollupDays: days.filter((day) => day.hasTrustedRollup).length,
    rollupDoneDays: days.filter((day) => day.rollupDone).length,
    missingDays: days.filter((day) => day.pv === null && day.rawUsage === null).map((day) => day.day),
    incompleteDays: days.filter((day) => day.completeness !== "complete").map((day) => day.day),
    firstCoveredDay: firstBy(
      (day) => day.hasDetail || day.hasTrustedRollup || day.pv !== null || day.rawUsage !== null,
    ),
    firstDetailDay: firstBy((day) => day.hasDetail),
    firstTrustedRollupDay: firstBy((day) => day.hasTrustedRollup),
    firstRollupDay: firstBy((day) => day.rollupDone),
  };

  return { days, totals, coverage, retentionStartDay };
}
