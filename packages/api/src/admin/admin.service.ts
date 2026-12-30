import { BadRequestException, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { beijingDay, dayStartUtc, dayString, startOfBeijingMonth } from "../analytics/time";
import { ResolvedRange, resolveRange, resolveGranularity, buildBuckets, bucketIndexForDay, bucketIndexForMs, queryString, type Bucket, type Granularity } from "./range";
import { parseOptionalText, toNum, isoDate, ratio, type Numeric } from "./shared";
import { liveSlugs } from "../copies/catalog";
import { assertKnownQuery } from "./range";

type UsageTotals = {
  web: { raw: number; effective: number; repeats: number };
  mcp: { raw: number; effective: number; repeats: number };
  total: { raw: number; effective: number; repeats: number };
};

type UsageGroupRow = { source: string; raw: Numeric; eff: Numeric; repeats?: Numeric };
type PageTotals = { pv: number; uv: number };

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async sql<T>(query: string, ...params: unknown[]): Promise<T[]> {
    return this.prisma.$queryRawUnsafe<T[]>(query, ...params);
  }

  async trackingStarts() {
    const [usage, page, mcp, user] = await Promise.all([
      this.prisma.usageEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.pageViewEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.mcpCallEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.user.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
    ]);
    const times = [usage?.occurredAt, page?.occurredAt, mcp?.occurredAt].filter((d): d is Date => d instanceof Date).map((d) => d.getTime());
    return {
      usageDetailStartAt: usage?.occurredAt ? usage.occurredAt.toISOString() : null,
      pageViewDetailStartAt: page?.occurredAt ? page.occurredAt.toISOString() : null,
      mcpCallDetailStartAt: mcp?.occurredAt ? mcp.occurredAt.toISOString() : null,
      trackingStartAt: times.length ? new Date(Math.min(...times)).toISOString() : null,
      registeredSince: user?.createdAt ? user.createdAt.toISOString() : null,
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

  private async periodMetrics(range: ResolvedRange) {
    const usage = await this.usageTotals(range.fromDay, range.toDay);
    const pages = await this.pageTotals(range.fromDay, range.toDay);
    const start = dayStartUtc(range.fromDay);
    const end = dayStartUtc(range.toDay + 1);
    const [newUsers, favoritesAdded, likesAdded] = await Promise.all([
      this.prisma.user.count({ where: { createdAt: { gte: start, lt: end } } }),
      this.prisma.effectFavorite.count({ where: { createdAt: { gte: start, lt: end } } }),
      this.prisma.effectLike.count({ where: { createdAt: { gte: start, lt: end } } }),
    ]);
    return {
      pv: pages.pv, uv: pages.uv,
      rawUsage: usage.total.raw, effectiveUsage: usage.total.effective,
      webRaw: usage.web.raw, webEffective: usage.web.effective,
      mcpRaw: usage.mcp.raw, mcpEffective: usage.mcp.effective,
      newUsers, favoritesAdded, likesAdded,
    };
  }

  async overview(rangeQuery: Record<string, unknown>) {
    assertKnownQuery(rangeQuery, ["range", "from", "to"]);
    const range = resolveRange(rangeQuery);
    const today = beijingDay(Date.now());
    const [rangeMetrics, todayMetrics, previousMetrics, pageCopyAgg, mcpAgg, detailAll, users, favorites, likes, starts, todayNewUsers] =
      await Promise.all([
        this.periodMetrics(range),
        this.periodMetrics({ ...range, preset: "today", fromDay: today, toDay: today, from: dayString(today), to: dayString(today), days: 1, isAll: false, prevFromDay: today - 1, prevToDay: today - 1 }),
        range.prevFromDay !== null && range.prevToDay !== null
          ? this.periodMetrics({ ...range, fromDay: range.prevFromDay, toDay: range.prevToDay, from: dayString(range.prevFromDay), to: dayString(range.prevToDay), days: range.prevToDay - range.prevFromDay + 1, isAll: false, prevFromDay: null, prevToDay: null })
          : Promise.resolve(null),
        this.prisma.promptCopy.aggregate({ _sum: { count: true, effectiveCount: true } }),
        this.prisma.mcpPromptUse.aggregate({ _sum: { count: true, effectiveCount: true } }),
        this.usageTotals(),
        this.prisma.user.count(),
        this.prisma.effectFavorite.count(),
        this.prisma.effectLike.count(),
        this.trackingStarts(),
        this.prisma.user.count({ where: { createdAt: { gte: dayStartUtc(today) } } }),
      ]);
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
    const rangeFinal = range.isAll
      ? {
          ...rangeMetrics,
          rawUsage: cumulative.rawUsage, effectiveUsage: cumulative.effectiveUsage,
          webRaw: cumulative.webRaw, webEffective: cumulative.webEffective,
          mcpRaw: cumulative.mcpRaw, mcpEffective: cumulative.mcpEffective,
        }
      : rangeMetrics;
    return {
      range,
      today: { day: dayString(today), ...todayMetrics, newUsers: todayNewUsers },
      metrics: rangeFinal,
      previous: previousMetrics,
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
    const granularity = resolveGranularity(rangeQuery, range);
    const starts = await this.trackingStarts();
    const trackingStartAt = starts.trackingStartAt ? new Date(starts.trackingStartAt) : null;
    let fromDay = range.fromDay;
    if (range.isAll && trackingStartAt) {
      const trackDay = beijingDay(trackingStartAt.getTime());
      if (granularity === "month") fromDay = startOfBeijingMonth(trackDay);
      else if (granularity === "week") fromDay = trackDay - ((trackDay + 3) % 7);
      else fromDay = trackDay;
    }
    const buckets = buildBuckets(fromDay, range.toDay, granularity);
    const series = buckets.map((bucket) => ({
      key: bucket.key,
      startDay: bucket.startDay,
      label: granularity === "hour" ? new Date(bucket.startMs + 8 * 3600000).toISOString().slice(0, 16).replace("T", " ") : dayString(bucket.startDay),
      status: !trackingStartAt || bucket.endMs <= trackingStartAt.getTime() ? "uncollected" : bucket.startMs < trackingStartAt.getTime() ? "partial" : "collected",
      pv: 0, uv: 0, rawUsage: 0, effectiveUsage: 0, webCopies: 0, webEffective: 0, mcpGets: 0, mcpEffective: 0, newUsers: 0,
    }));
    if (granularity === "hour") {
      const hourEvents = await this.prisma.usageEvent.findMany({
        where: { day: { gte: range.fromDay, lte: range.toDay } },
        select: { occurredAt: true, source: true, effective: true },
      });
      for (const event of hourEvents) {
        const idx = bucketIndexForMs(buckets, event.occurredAt.getTime());
        if (idx < 0) continue;
        const eff = event.effective ? 1 : 0;
        series[idx].rawUsage += 1; series[idx].effectiveUsage += eff;
        if (event.source === "web") { series[idx].webCopies += 1; series[idx].webEffective += eff; }
        if (event.source === "mcp") { series[idx].mcpGets += 1; series[idx].mcpEffective += eff; }
      }
    } else {
      const usageRows = await this.sql<{ day: Numeric; source: string; raw: Numeric; eff: Numeric }>(
        "SELECT day, source, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE day BETWEEN ? AND ? GROUP BY day, source",
        range.fromDay,
        range.toDay,
      );
      for (const row of usageRows) {
        const idx = bucketIndexForDay(buckets, toNum(row.day));
        if (idx < 0) continue;
        const raw = toNum(row.raw); const eff = toNum(row.eff);
        series[idx].rawUsage += raw; series[idx].effectiveUsage += eff;
        if (row.source === "web") { series[idx].webCopies += raw; series[idx].webEffective += eff; }
        if (row.source === "mcp") { series[idx].mcpGets += raw; series[idx].mcpEffective += eff; }
      }
    }
    if (granularity === "hour") {
      const events = await this.prisma.pageViewEvent.findMany({
        where: { day: { gte: range.fromDay, lte: range.toDay } },
        select: { occurredAt: true, visitorMarker: true },
      });
      const visitors: Set<string>[] = buckets.map(() => new Set());
      for (const event of events) {
        const idx = bucketIndexForMs(buckets, event.occurredAt.getTime());
        if (idx < 0) continue;
        series[idx].pv += 1; visitors[idx].add(event.visitorMarker);
      }
      series.forEach((point, i) => { point.uv = visitors[i].size; });
    } else if (granularity === "day") {
      const pageRows = await this.sql<{ day: Numeric; pv: Numeric; uv: Numeric }>(
        "SELECT day, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY day",
        range.fromDay, range.toDay,
      );
      for (const row of pageRows) {
        const idx = bucketIndexForDay(buckets, toNum(row.day));
        if (idx < 0) continue;
        series[idx].pv += toNum(row.pv); series[idx].uv += toNum(row.uv);
      }
    } else if (granularity === "week") {
      const pageRows = await this.sql<{ w: Numeric; pv: Numeric; uv: Numeric }>(
        "SELECT ((day + 3) / 7) AS w, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY w",
        range.fromDay, range.toDay,
      );
      for (const row of pageRows) {
        const weekStart = toNum(row.w) * 7 - 3;
        const idx = bucketIndexForDay(buckets, weekStart);
        if (idx < 0) continue;
        series[idx].pv += toNum(row.pv); series[idx].uv += toNum(row.uv);
      }
    } else {
      const pageRows = await this.sql<{ m: string; pv: Numeric; uv: Numeric }>(
        "SELECT strftime('%Y-%m', day * 86400, 'unixepoch') AS m, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY m",
        range.fromDay, range.toDay,
      );
      for (const row of pageRows) {
        const idx = buckets.findIndex((b) => dayString(b.startDay).slice(0, 7) === row.m);
        if (idx < 0) continue;
        series[idx].pv += toNum(row.pv); series[idx].uv += toNum(row.uv);
      }
    }
    const users = await this.prisma.user.findMany({
      where: { createdAt: { gte: dayStartUtc(fromDay), lt: dayStartUtc(range.toDay + 1) } },
      select: { createdAt: true },
    });
    for (const user of users) {
      const idx = bucketIndexForDay(buckets, beijingDay(user.createdAt.getTime()));
      if (idx >= 0) series[idx].newUsers += 1;
    }
    const totals = await this.periodMetrics({ ...range, fromDay, toDay: range.toDay });
    return {
      range: { ...range, fromDay, from: dayString(fromDay) },
      granularity,
      trackingStartAt: starts.trackingStartAt,
      buckets: series,
      totals: {
        pv: totals.pv, uv: totals.uv, rawUsage: totals.rawUsage, effectiveUsage: totals.effectiveUsage,
        webCopies: totals.webRaw, webEffective: totals.webEffective, mcpGets: totals.mcpRaw, mcpEffective: totals.mcpEffective,
        newUsers: totals.newUsers,
      },
      updatedAt: new Date().toISOString(),
    };
  }

  async realtime() {
    const now = Date.now();
    const cut5 = new Date(now - 5 * 60 * 1000);
    const cut30 = new Date(now - 30 * 60 * 1000);
    const [active, pv30, web30, mcp30, recent] = await Promise.all([
      this.prisma.pageViewEvent.findMany({ where: { occurredAt: { gte: cut5 } }, select: { visitorMarker: true }, distinct: ["visitorMarker"] }),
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
    const [totalUsers, users, favoritesTotal, likesTotal, starts] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.findMany({ select: { createdAt: true, githubId: true, password: true } }),
      this.prisma.effectFavorite.count(),
      this.prisma.effectLike.count(),
      this.trackingStarts(),
    ]);
    const newToday = users.filter((u) => beijingDay(u.createdAt.getTime()) === today).length;
    const new7d = users.filter((u) => beijingDay(u.createdAt.getTime()) >= today - 6).length;
    const new30d = users.filter((u) => beijingDay(u.createdAt.getTime()) >= today - 29).length;
    const github = users.filter((u) => Boolean(u.githubId)).length;
    const emailOnly = totalUsers - github;
    const inRange = (u: { createdAt: Date }) => {
      const day = beijingDay(u.createdAt.getTime());
      return day >= range.fromDay && day <= range.toDay;
    };
    const rangeNewUsers = users.filter(inRange).length;
    let prevRangeNewUsers: number | null = null;
    if (range.prevFromDay !== null && range.prevToDay !== null) {
      prevRangeNewUsers = users.filter((u) => {
        const day = beijingDay(u.createdAt.getTime());
        return day >= (range.prevFromDay as number) && day <= (range.prevToDay as number);
      }).length;
    }
    const usageWhere = " WHERE day BETWEEN ? AND ?";
    const authRows = await this.sql<{ authenticated: Numeric; raw: Numeric; eff: Numeric }>(
      "SELECT authenticated, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent" + usageWhere + " GROUP BY authenticated",
      range.fromDay, range.toDay,
    );
    const webAuthRows = await this.sql<{ authenticated: Numeric; raw: Numeric; eff: Numeric }>(
      "SELECT authenticated, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent" + usageWhere + " AND source = 'web' GROUP BY authenticated",
      range.fromDay, range.toDay,
    );
    const split = (rows: { authenticated: Numeric; raw: Numeric; eff: Numeric }[]) => {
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
    const webUsageByAuth = split(webAuthRows);
    const activeRows = await this.sql<{ day: Numeric; active: Numeric }>(
      "SELECT day, COUNT(DISTINCT actorMarker) AS active FROM UsageEvent WHERE day BETWEEN ? AND ? AND authenticated = 1 AND actorMarker IS NOT NULL GROUP BY day",
      range.fromDay, range.toDay,
    );
    const activeByDay = new Map<number, number>();
    for (const row of activeRows) activeByDay.set(toNum(row.day), toNum(row.active));
    const favRows = await this.prisma.effectFavorite.findMany({ where: { createdAt: { gte: dayStartUtc(range.fromDay), lt: dayStartUtc(range.toDay + 1) } }, select: { createdAt: true } });
    const likeRows = await this.prisma.effectLike.findMany({ where: { createdAt: { gte: dayStartUtc(range.fromDay), lt: dayStartUtc(range.toDay + 1) } }, select: { createdAt: true } });
    const favByDay = new Map<number, number>();
    const likeByDay = new Map<number, number>();
    for (const row of favRows) { const d = beijingDay(row.createdAt.getTime()); favByDay.set(d, (favByDay.get(d) ?? 0) + 1); }
    for (const row of likeRows) { const d = beijingDay(row.createdAt.getTime()); likeByDay.set(d, (likeByDay.get(d) ?? 0) + 1); }
    const newByDay = new Map<number, number>();
    for (const u of users) { const d = beijingDay(u.createdAt.getTime()); newByDay.set(d, (newByDay.get(d) ?? 0) + 1); }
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
        favorites: favoritesTotal, likes: likesTotal,
      },
      providers: { github, email: emailOnly, githubRatio: ratio(github, totalUsers), emailRatio: ratio(emailOnly, totalUsers) },
      usageByAuth, webUsageByAuth,
      series,
      registeredSince: starts.registeredSince,
      trackingStartAt: starts.trackingStartAt,
      notes: {
        activeUsers: "Logged-in accounts with at least one web prompt copy on that Beijing day. MCP usage is not linked to accounts.",
        registeredSince: "Account creation timestamps are available for all accounts. Favorites and likes trends cover rows that still exist in the database.",
      },
      updatedAt: new Date().toISOString(),
    };
  }

  async stacks(rangeQuery: Record<string, unknown>) {
    assertKnownQuery(rangeQuery, ["range", "from", "to", "source", "slug"]);
    const range = resolveRange(rangeQuery);
    const sourceRaw = queryString(rangeQuery.source) ?? "all";
    if (!["all", "web", "mcp"].includes(sourceRaw)) throw new BadRequestException("INVALID_SOURCE");
    const slugRaw = queryString(rangeQuery.slug);
    if (slugRaw !== undefined && !liveSlugs.has(slugRaw)) throw new BadRequestException("INVALID_SLUG");
    const clauses = ["day BETWEEN ? AND ?"];
    const params: unknown[] = [range.fromDay, range.toDay];
    if (sourceRaw !== "all") { clauses.push("source = ?"); params.push(sourceRaw); }
    if (slugRaw !== undefined) { clauses.push("slug = ?"); params.push(slugRaw); }
    const rows = await this.sql<{ source: string; stack: string; variant: string; lang: string; raw: Numeric; eff: Numeric }>(
      "SELECT source, stack, variant, lang, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE " +
        clauses.join(" AND ") + " GROUP BY source, stack, variant, lang",
      ...params,
    );
    const stackMap = new Map<string, { stack: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number; raw: number; effective: number }>();
    const variantMap = new Map<string, { variant: string; raw: number; effective: number }>();
    const langMap = new Map<string, { lang: string; raw: number; effective: number }>();
    const combos: { source: string; stack: string; variant: string; lang: string; raw: number; effective: number }[] = [];
    for (const row of rows) {
      const raw = toNum(row.raw);
      const eff = toNum(row.eff);
      const stack = stackMap.get(row.stack) ?? { stack: row.stack, webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0, raw: 0, effective: 0 };
      stack.raw += raw; stack.effective += eff;
      if (row.source === "web") { stack.webRaw += raw; stack.webEffective += eff; }
      else if (row.source === "mcp") { stack.mcpRaw += raw; stack.mcpEffective += eff; }
      stackMap.set(row.stack, stack);
      const variant = variantMap.get(row.variant) ?? { variant: row.variant, raw: 0, effective: 0 };
      variant.raw += raw; variant.effective += eff; variantMap.set(row.variant, variant);
      const lang = langMap.get(row.lang) ?? { lang: row.lang, raw: 0, effective: 0 };
      lang.raw += raw; lang.effective += eff; langMap.set(row.lang, lang);
      combos.push({ source: row.source, stack: row.stack, variant: row.variant, lang: row.lang, raw, effective: eff });
    }
    const byRaw = <T extends { raw: number }>(a: T, b: T) => b.raw - a.raw;
    const starts = await this.trackingStarts();
    return {
      range, source: sourceRaw, slug: slugRaw ?? null,
      stacks: [...stackMap.values()].sort(byRaw),
      variants: [...variantMap.values()].sort(byRaw),
      langs: [...langMap.values()].sort(byRaw),
      combos: combos.sort((a, b) => b.raw - a.raw || b.effective - a.effective),
      trackingStartAt: starts.usageDetailStartAt,
      updatedAt: new Date().toISOString(),
    };
  }

  async system() {
    const starts = await this.trackingStarts();
    const today = beijingDay(Date.now());
    const cutoff = today - 90;
    const [usageCount, pvCount, mcpCount, sessionCount, usageOld, pvOld, mcpOld, usageOldest, pvOldest, mcpOldest, pcRows, psRows] = await Promise.all([
      this.prisma.usageEvent.count(),
      this.prisma.pageViewEvent.count(),
      this.prisma.mcpCallEvent.count(),
      this.prisma.visitSession.count(),
      this.prisma.usageEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.pageViewEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.mcpCallEvent.count({ where: { day: { lt: cutoff } } }),
      this.prisma.usageEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.pageViewEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.prisma.mcpCallEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
      this.sql<{ page_count: Numeric }>("PRAGMA page_count"),
      this.sql<{ page_size: Numeric }>("PRAGMA page_size"),
    ]);
    const dbSizeBytes = toNum(pcRows[0]?.page_count) * toNum(psRows[0]?.page_size);
    return {
      starts,
      counts: { usageEvents: usageCount, pageViewEvents: pvCount, mcpCallEvents: mcpCount, visitSessions: sessionCount },
      oldest: {
        usageEvent: usageOldest?.occurredAt?.toISOString() ?? null,
        pageViewEvent: pvOldest?.occurredAt?.toISOString() ?? null,
        mcpCallEvent: mcpOldest?.occurredAt?.toISOString() ?? null,
      },
      retention: {
        usageDetailDays: 90,
        pageViewDetailDays: 90,
        mcpCallDetailDays: 90,
        sessionDays: 90,
        dailyAggregates: "kept in existing PromptCopy and McpPromptUse counters",
        pendingPrune: { usageEvents: usageOld, pageViewEvents: pvOld, mcpCallEvents: mcpOld },
        automaticPrune: process.env.ANALYTICS_MAINTENANCE_SCHEDULED === "true",
        maintenance: "Scheduled maintenance: deploy/feelcurve-analytics-maintenance.timer runs scripts/analytics-maintenance.cjs --prune --yes daily. The script verifies rollup coverage before deleting detail rows older than 90 days. Set ANALYTICS_MAINTENANCE_SCHEDULED=true only after installing the timer. Run without --prune for a read-only report; PromptCopy, McpPromptUse and DailyMetric are never deleted.",
      },
      database: { sizeBytes: dbSizeBytes },
      updatedAt: new Date().toISOString(),
    };
  }
}
