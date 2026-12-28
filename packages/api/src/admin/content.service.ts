import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { isExcludedPath, validPagePath } from "../analytics/analytics.service";
import { beijingDay, dayStartUtc, dayString } from "../analytics/time";
import { assertKnownQuery, queryString, resolveRange, type ResolvedRange } from "./range";
import { PAGE_TYPES, parseOptionalEnum, parseOptionalText, parsePaging, parseSort, toNum, isoDate, ratio, type Numeric } from "./shared";
import { AdminService } from "./admin.service";
import { liveSlugs } from "../copies/catalog";

export const PAGE_SORTS = ["path", "pv", "uv", "sessions", "viewsPerVisitor", "avgEngagedMs", "bounceRate", "entries", "exits", "webCopies", "conversion", "lastVisitAt"] as const;
export type PageRow = {
  path: string;
  pageType: string;
  effectSlug: string | null;
  pv: number;
  uv: number;
  sessions: number;
  viewsPerVisitor: number | null;
  avgEngagedMs: number | null;
  engagedMs: number;
  bounceRate: number | null;
  entries: number;
  exits: number;
  webCopies: number | null;
  conversion: number | null;
  lastVisitAt: string | null;
};

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService, private readonly admin: AdminService) {}

  private sql<T>(query: string, ...params: unknown[]) {
    return this.prisma.$queryRawUnsafe<T[]>(query, ...params);
  }

  async computePageRows(range: ResolvedRange): Promise<PageRow[]> {
    const [stats, entriesRows, exitsRows, typeRows, lastRows, webBySlug, heroRows] = await Promise.all([
      this.sql<{ pagePath: string; pv: Numeric; uv: Numeric; sessions: Numeric; engaged: Numeric }>(
        "SELECT pagePath, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv, COUNT(DISTINCT sessionId) AS sessions, " +
          "COALESCE(SUM(engagedMs), 0) AS engaged FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY pagePath",
        range.fromDay, range.toDay,
      ),
      this.sql<{ path: string; entries: Numeric; bounces: Numeric }>(
        "SELECT entryPath AS path, COUNT(*) AS entries, COALESCE(SUM(CASE WHEN pageViews <= 1 THEN 1 ELSE 0 END), 0) AS bounces " +
          "FROM VisitSession WHERE day BETWEEN ? AND ? GROUP BY entryPath",
        range.fromDay, range.toDay,
      ),
      this.sql<{ path: string; exits: Numeric }>(
        "SELECT exitPath AS path, COUNT(*) AS exits FROM VisitSession WHERE day BETWEEN ? AND ? GROUP BY exitPath",
        range.fromDay, range.toDay,
      ),
      this.prisma.pageViewEvent.groupBy({ by: ["pagePath", "pageType"], _max: { occurredAt: true } }),
      this.prisma.pageViewEvent.groupBy({
        by: ["pagePath"],
        where: { day: { gte: range.fromDay, lte: range.toDay } },
        _max: { occurredAt: true },
      }),
      this.sql<{ slug: string; c: Numeric }>(
        "SELECT slug, COUNT(*) AS c FROM UsageEvent WHERE source = 'web' AND day BETWEEN ? AND ? GROUP BY slug",
        range.fromDay, range.toDay,
      ),
      this.sql<{ c: Numeric }>(
        "SELECT COUNT(*) AS c FROM UsageEvent WHERE source = 'web' AND surface = 'hero' AND day BETWEEN ? AND ?",
        range.fromDay, range.toDay,
      ),
    ]);
    const entryMap = new Map(entriesRows.map((row) => [row.path, { entries: toNum(row.entries), bounces: toNum(row.bounces) }]));
    const exitMap = new Map(exitsRows.map((row) => [row.path, toNum(row.exits)]));
    const lastMap = new Map(lastRows.map((row) => [row.pagePath, row._max.occurredAt]));
    const typeMap = new Map(typeRows.map((row) => [row.pagePath, row.pageType]));
    const slugMap = new Map(webBySlug.map((row) => [row.slug, toNum(row.c)]));
    const heroCopies = toNum(heroRows[0]?.c);
    const rows: PageRow[] = stats.map((row) => {
      const path = row.pagePath;
      const pageType = typeMap.get(path) ?? "page";
      const effectSlug = pageType === "effect" && /^\/effects\/[^/]+$/.test(path) ? path.slice("/effects/".length) : null;
      const pv = toNum(row.pv); const uv = toNum(row.uv);
      const entries = entryMap.get(path)?.entries ?? 0;
      const bounces = entryMap.get(path)?.bounces ?? 0;
      const engagedMs = toNum(row.engaged);
      const last = lastMap.get(path);
      let webCopies: number | null = null;
      if (effectSlug) webCopies = slugMap.get(effectSlug) ?? 0;
      else if (path === "/") webCopies = heroCopies;
      const conversion = webCopies !== null && uv > 0 ? ratio(webCopies, uv) : null;
      return {
        path, pageType, effectSlug, pv, uv, sessions: toNum(row.sessions),
        viewsPerVisitor: ratio(pv, uv),
        avgEngagedMs: pv > 0 ? Math.round(engagedMs / pv) : null,
        engagedMs,
        bounceRate: entries > 0 ? ratio(bounces, entries) : null,
        entries, exits: exitMap.get(path) ?? 0,
        webCopies, conversion,
        lastVisitAt: last ? isoDate(last) : null,
      };
    });
    return rows;
  }

  async pages(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to", "q", "pageType", "sort", "order", "page", "pageSize"]);
    const range = resolveRange(query);
    const q = parseOptionalText(query.q, "q", 180)?.toLowerCase();
    const pageType = parseOptionalEnum(query.pageType, PAGE_TYPES, "pageType");
    const { sort, order } = parseSort(query, PAGE_SORTS, "pv");
    const paging = parsePaging(query, 25, 100);
    let rows = await this.computePageRows(range);
    if (q) rows = rows.filter((row) => row.path.toLowerCase().includes(q));
    if (pageType) rows = rows.filter((row) => row.pageType === pageType);
    const compare = (a: PageRow, b: PageRow): number => {
      if (sort === "path") return a.path.localeCompare(b.path) * (order === "asc" ? 1 : -1);
      if (sort === "lastVisitAt") {
        if (!a.lastVisitAt && !b.lastVisitAt) return 0;
        if (!a.lastVisitAt) return 1;
        if (!b.lastVisitAt) return -1;
        return (a.lastVisitAt < b.lastVisitAt ? -1 : 1) * (order === "asc" ? 1 : -1);
      }
      const av = a[sort as keyof PageRow];
      const bv = b[sort as keyof PageRow];
      const an = av === null || av === undefined ? null : Number(av);
      const bn = bv === null || bv === undefined ? null : Number(bv);
      if (an === null && bn === null) return 0;
      if (an === null) return 1;
      if (bn === null) return -1;
      return (an - bn) * (order === "asc" ? 1 : -1);
    };
    const sorted = [...rows].sort(compare);
    const starts = await this.admin.trackingStarts();
    return {
      range,
      rows: sorted.slice(paging.skip, paging.skip + paging.take),
      total: sorted.length, page: paging.page, pageSize: paging.pageSize,
      definitions: {
        pv: "Page views recorded on initial load, refresh, client-side navigation, back and forward. Query string changes and parameter changes are not page views.",
        uv: "Distinct anonymous visitor markers with at least one page view of the page in the selected date range. Range UV is counted across the whole range, never summed from daily UV.",
        sessions: "Distinct 30-minute activity sessions that viewed the page in the selected range.",
        bounceRate: "Sessions that entered on this page with exactly one page view divided by sessions that entered on this page.",
        avgEngagedMs: "Foreground time reported by heartbeat and visibility events, averaged per page view. Capped per heartbeat.",
        webCopies: "Web prompt copy events attributed to the page. Effect pages use all web copies of that effect; the home page uses workbench (hero) copies. Other pages show no data.",
        conversion: "Attributed web prompt copies divided by page UV. Only available for effect detail pages and the home page.",
      },
      trackingStartAt: starts.trackingStartAt,
      pageViewDetailStartAt: starts.pageViewDetailStartAt,
      updatedAt: new Date().toISOString(),
    };
  }

  async exportPageRows(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to", "q", "pageType", "sort", "order"]);
    const range = resolveRange(query);
    const q = parseOptionalText(query.q, "q", 180)?.toLowerCase();
    const pageType = parseOptionalEnum(query.pageType, PAGE_TYPES, "pageType");
    const { sort, order } = parseSort(query, PAGE_SORTS, "pv");
    let rows = await this.computePageRows(range);
    if (q) rows = rows.filter((row) => row.path.toLowerCase().includes(q));
    if (pageType) rows = rows.filter((row) => row.pageType === pageType);
    const sorted = [...rows].sort((a, b) => {
      if (sort === "path") return a.path.localeCompare(b.path) * (order === "asc" ? 1 : -1);
      if (sort === "lastVisitAt") {
        if (!a.lastVisitAt && !b.lastVisitAt) return 0;
        if (!a.lastVisitAt) return 1;
        if (!b.lastVisitAt) return -1;
        return (a.lastVisitAt < b.lastVisitAt ? -1 : 1) * (order === "asc" ? 1 : -1);
      }
      const av = a[sort as keyof PageRow];
      const bv = b[sort as keyof PageRow];
      const an = av === null || av === undefined ? null : Number(av);
      const bn = bv === null || bv === undefined ? null : Number(bv);
      if (an === null && bn === null) return 0;
      if (an === null) return 1;
      if (bn === null) return -1;
      return (an - bn) * (order === "asc" ? 1 : -1);
    });
    return { rows: sorted, range };
  }

  async pageDetail(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to", "path"]);
    const range = resolveRange(query);
    const path = queryString(query.path);
    if (!path || !validPagePath(path) || isExcludedPath(path)) throw new BadRequestException("INVALID_PAGE_PATH");
    const rows = await this.computePageRows(range);
    const row = rows.find((item) => item.path === path);
    if (!row) throw new NotFoundException("PAGE_NOT_FOUND");
    const starts = await this.admin.trackingStarts();
    const trackingMs = starts.pageViewDetailStartAt ? new Date(starts.pageViewDetailStartAt).getTime() : null;
    const [seriesRows, sourceRows, countryRows, regionRows, deviceRows, browserRows, prevRows, sessionRows] = await Promise.all([
      this.sql<{ day: Numeric; pv: Numeric; uv: Numeric }>(
        "SELECT day, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE pagePath = ? AND day BETWEEN ? AND ? GROUP BY day ORDER BY day",
        path, range.fromDay, range.toDay,
      ),
      this.sql<{ key: string; pv: Numeric; uv: Numeric }>(
        "SELECT sourceChannel AS key, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent " +
          "WHERE pagePath = ? AND day BETWEEN ? AND ? GROUP BY sourceChannel ORDER BY pv DESC",
        path, range.fromDay, range.toDay,
      ),
      this.sql<{ key: string; pv: Numeric; uv: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS key, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent " +
          "WHERE pagePath = ? AND day BETWEEN ? AND ? GROUP BY COALESCE(country, 'unknown') ORDER BY pv DESC LIMIT 20",
        path, range.fromDay, range.toDay,
      ),
      this.sql<{ country: string; key: string; pv: Numeric; uv: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COALESCE(region, 'unknown') AS key, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv " +
          "FROM PageViewEvent WHERE pagePath = ? AND day BETWEEN ? AND ? GROUP BY COALESCE(country, 'unknown'), COALESCE(region, 'unknown') ORDER BY pv DESC LIMIT 20",
        path, range.fromDay, range.toDay,
      ),
      this.sql<{ key: string; pv: Numeric; uv: Numeric }>(
        "SELECT COALESCE(deviceType, 'unknown') AS key, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent " +
          "WHERE pagePath = ? AND day BETWEEN ? AND ? GROUP BY COALESCE(deviceType, 'unknown') ORDER BY pv DESC",
        path, range.fromDay, range.toDay,
      ),
      this.sql<{ key: string; pv: Numeric; uv: Numeric }>(
        "SELECT COALESCE(browser, 'unknown') AS key, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent " +
          "WHERE pagePath = ? AND day BETWEEN ? AND ? GROUP BY COALESCE(browser, 'unknown') ORDER BY pv DESC",
        path, range.fromDay, range.toDay,
      ),
      this.sql<{ key: string; pv: Numeric }>(
        "SELECT COALESCE(prevPath, '') AS key, COUNT(*) AS pv FROM PageViewEvent WHERE pagePath = ? AND day BETWEEN ? AND ? GROUP BY COALESCE(prevPath, '') ORDER BY pv DESC LIMIT 10",
        path, range.fromDay, range.toDay,
      ),
      this.sql<{ sessionId: string }>(
        "SELECT DISTINCT sessionId FROM PageViewEvent WHERE pagePath = ? AND day BETWEEN ? AND ? LIMIT 500",
        path, range.fromDay, range.toDay,
      ),
    ]);
    const seriesMap = new Map(seriesRows.map((r) => [toNum(r.day), { pv: toNum(r.pv), uv: toNum(r.uv) }]));
    const series: { day: string; dayNumber: number; pv: number; uv: number; status: string }[] = [];
    for (let day = range.fromDay; day <= range.toDay; day++) {
      const point = seriesMap.get(day);
      const endMs = dayStartUtc(day + 1).getTime();
      series.push({
        day: dayString(day), dayNumber: day,
        pv: point?.pv ?? 0, uv: point?.uv ?? 0,
        status: trackingMs !== null && endMs > trackingMs ? "collected" : "uncollected",
      });
    }
    // Common next pages: inspect transitions within sessions that viewed this page.
    const nextMap = new Map<string, number>();
    const sessionIds = sessionRows.map((r) => r.sessionId).filter(Boolean);
    const events: { sessionId: string; pagePath: string; occurredAt: Date }[] = [];
    for (let i = 0; i < sessionIds.length; i += 300) {
      const chunk = sessionIds.slice(i, i + 300);
      const part = await this.prisma.pageViewEvent.findMany({
        where: { sessionId: { in: chunk } },
        select: { sessionId: true, pagePath: true, occurredAt: true },
        orderBy: [{ sessionId: "asc" }, { occurredAt: "asc" }],
        take: 20000,
      });
      events.push(...part);
      if (events.length >= 20000) break;
    }
    const bySession = new Map<string, { pagePath: string; occurredAt: Date }[]>();
    for (const event of events) {
      const list = bySession.get(event.sessionId) ?? [];
      list.push({ pagePath: event.pagePath, occurredAt: event.occurredAt });
      bySession.set(event.sessionId, list);
    }
    for (const list of bySession.values()) {
      for (let i = 0; i < list.length - 1; i++) {
        if (list[i].pagePath !== path) continue;
        const next = list[i + 1].pagePath;
        if (next === path) continue;
        nextMap.set(next, (nextMap.get(next) ?? 0) + 1);
      }
    }
    const nextPages = Array.from(nextMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([key, pv]) => ({ key, pv }));
    const relatedUsage = await this.pageUsage(path, row, range);
    return {
      path, range, row, series,
      sources: sourceRows.map((r) => ({ key: r.key, pv: toNum(r.pv), uv: toNum(r.uv) })),
      countries: countryRows.map((r) => ({ key: r.key, pv: toNum(r.pv), uv: toNum(r.uv) })),
      regions: regionRows.map((r) => ({ country: r.country, key: r.key, pv: toNum(r.pv), uv: toNum(r.uv) })),
      devices: deviceRows.map((r) => ({ key: r.key, pv: toNum(r.pv), uv: toNum(r.uv) })),
      browsers: browserRows.map((r) => ({ key: r.key, pv: toNum(r.pv), uv: toNum(r.uv) })),
      entryPages: prevRows.map((r) => ({ key: r.key || "direct", pv: toNum(r.pv) })),
      nextPages: nextPages.map((r) => ({ key: r.key || "unknown", pv: r.pv })),
      relatedUsage,
      trackingStartAt: starts.trackingStartAt,
      pageViewDetailStartAt: starts.pageViewDetailStartAt,
      updatedAt: new Date().toISOString(),
    };
  }

  private async pageUsage(path: string, row: PageRow, range: ResolvedRange) {
    const isEffect = row.pageType === "effect" && row.effectSlug && liveSlugs.has(row.effectSlug);
    const isHome = path === "/";
    if (!isEffect && !isHome) return null;
    const slug = isEffect ? row.effectSlug : null;
    const baseWhere = isHome ? ["source = 'web' AND surface = 'hero' AND day BETWEEN ? AND ?", range.fromDay, range.toDay]
      : ["source = 'web' AND slug = ? AND day BETWEEN ? AND ?", slug, range.fromDay, range.toDay];
    const [totalsRows, surfaceRows, stackRows, variantRows, langRows, recent] = await Promise.all([
      this.sql<{ raw: Numeric; eff: Numeric }>("SELECT COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE " + baseWhere[0], ...baseWhere.slice(1)),
      this.sql<{ key: string; raw: Numeric; eff: Numeric }>("SELECT COALESCE(surface, 'other') AS key, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE " + baseWhere[0] + " GROUP BY COALESCE(surface, 'other') ORDER BY raw DESC", ...baseWhere.slice(1)),
      this.sql<{ key: string; raw: Numeric; eff: Numeric }>("SELECT stack AS key, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE " + baseWhere[0] + " GROUP BY stack ORDER BY raw DESC", ...baseWhere.slice(1)),
      this.sql<{ key: string; raw: Numeric; eff: Numeric }>("SELECT variant AS key, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE " + baseWhere[0] + " GROUP BY variant ORDER BY raw DESC", ...baseWhere.slice(1)),
      this.sql<{ key: string; raw: Numeric; eff: Numeric }>("SELECT lang AS key, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE " + baseWhere[0] + " GROUP BY lang ORDER BY raw DESC", ...baseWhere.slice(1)),
      this.prisma.usageEvent.findMany({
        where: isHome ? { source: "web", surface: "hero", day: { gte: range.fromDay, lte: range.toDay } } : { source: "web", slug: slug as string, day: { gte: range.fromDay, lte: range.toDay } },
        orderBy: { occurredAt: "desc" }, take: 10,
      }),
    ]);
    return {
      scope: isEffect ? "effect" : "hero",
      slug: slug ?? null,
      raw: toNum(totalsRows[0]?.raw), effective: toNum(totalsRows[0]?.eff),
      surfaces: surfaceRows.map((r) => ({ key: r.key, raw: toNum(r.raw), effective: toNum(r.eff) })),
      stacks: stackRows.map((r) => ({ key: r.key, raw: toNum(r.raw), effective: toNum(r.eff) })),
      variants: variantRows.map((r) => ({ key: r.key, raw: toNum(r.raw), effective: toNum(r.eff) })),
      langs: langRows.map((r) => ({ key: r.key, raw: toNum(r.raw), effective: toNum(r.eff) })),
      recent: recent.map((event) => ({ id: event.id, occurredAt: event.occurredAt.toISOString(), surface: event.surface, stack: event.stack, variant: event.variant, lang: event.lang, country: event.country, region: event.region, effective: event.effective, dedupReason: event.dedupReason })),
    };
  }

  async regions(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to", "source"]);
    const range = resolveRange(query);
    const source = parseOptionalEnum(query.source, ["all", "web", "mcp"], "source") ?? "all";
    const usageSource = source === "all" ? "" : " AND source = ?";
    const params = source === "all" ? [range.fromDay, range.toDay] : [range.fromDay, range.toDay, source];
    const [pageCountryRows, usageCountryRows, pageProvinceRows, usageProvinceRows, pageCityRows, usageCityRows, countryEffects, provinceEffects] = await Promise.all([
      this.sql<{ country: string; pv: Numeric; uv: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE day BETWEEN ? AND ? GROUP BY COALESCE(country, 'unknown')",
        range.fromDay, range.toDay,
      ),
      this.sql<{ country: string; raw: Numeric; eff: Numeric; webRaw: Numeric; webEff: Numeric; mcpRaw: Numeric; mcpEff: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff, " +
          "COALESCE(SUM(CASE WHEN source = 'web' THEN 1 ELSE 0 END), 0) AS webRaw, COALESCE(SUM(CASE WHEN source = 'web' AND effective = 1 THEN 1 ELSE 0 END), 0) AS webEff, " +
          "COALESCE(SUM(CASE WHEN source = 'mcp' THEN 1 ELSE 0 END), 0) AS mcpRaw, COALESCE(SUM(CASE WHEN source = 'mcp' AND effective = 1 THEN 1 ELSE 0 END), 0) AS mcpEff " +
          "FROM UsageEvent WHERE day BETWEEN ? AND ?" + usageSource + " GROUP BY COALESCE(country, 'unknown')",
        ...params,
      ),
      this.sql<{ region: string; pv: Numeric; uv: Numeric }>(
        "SELECT COALESCE(region, 'unknown') AS region, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE country = 'CN' AND day BETWEEN ? AND ? GROUP BY COALESCE(region, 'unknown')",
        range.fromDay, range.toDay,
      ),
      this.sql<{ region: string; raw: Numeric; eff: Numeric; webRaw: Numeric; mcpRaw: Numeric }>(
        "SELECT COALESCE(region, 'unknown') AS region, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff, " +
          "COALESCE(SUM(CASE WHEN source = 'web' THEN 1 ELSE 0 END), 0) AS webRaw, COALESCE(SUM(CASE WHEN source = 'mcp' THEN 1 ELSE 0 END), 0) AS mcpRaw " +
          "FROM UsageEvent WHERE country = 'CN' AND day BETWEEN ? AND ?" + usageSource + " GROUP BY COALESCE(region, 'unknown')",
        ...params,
      ),
      this.sql<{ country: string; region: string; city: string; pv: Numeric; uv: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COALESCE(region, 'unknown') AS region, city, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv " +
          "FROM PageViewEvent WHERE city IS NOT NULL AND city != '' AND day BETWEEN ? AND ? GROUP BY COALESCE(country, 'unknown'), COALESCE(region, 'unknown'), city",
        range.fromDay, range.toDay,
      ),
      this.sql<{ country: string; region: string; city: string; raw: Numeric; eff: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COALESCE(region, 'unknown') AS region, city, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE city IS NOT NULL AND city != '' AND day BETWEEN ? AND ?" + usageSource + " GROUP BY COALESCE(country, 'unknown'), COALESCE(region, 'unknown'), city",
        ...params,
      ),
      this.sql<{ country: string; slug: string; raw: Numeric; eff: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, slug, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE day BETWEEN ? AND ?" + usageSource + " GROUP BY COALESCE(country, 'unknown'), slug ORDER BY raw DESC",
        ...params,
      ),
      this.sql<{ region: string; slug: string; raw: Numeric; eff: Numeric }>(
        "SELECT COALESCE(region, 'unknown') AS region, slug, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE country = 'CN' AND day BETWEEN ? AND ?" + usageSource + " GROUP BY COALESCE(region, 'unknown'), slug ORDER BY raw DESC",
        ...params,
      ),
    ]);
    const topBy = (rows: { slug: string; raw: Numeric; eff: Numeric }[]) =>
      rows.filter((r) => liveSlugs.has(r.slug)).slice(0, 3).map((r) => ({ slug: r.slug, raw: toNum(r.raw), effective: toNum(r.eff) }));
    const grouped = <K extends string>(rows: { slug: string; raw: Numeric; eff: Numeric }[], keyOf: (row: typeof rows[number]) => K) => {
      const map = new Map<string, { slug: string; raw: Numeric; eff: Numeric }[]>();
      for (const row of rows) {
        if (!liveSlugs.has(row.slug)) continue;
        const k = keyOf(row);
        const list = map.get(k) ?? [];
        if (list.length < 3) list.push(row);
        map.set(k, list);
      }
      return map;
    };
    const countryEffectsMap = grouped(countryEffects, (r) => (r as unknown as { country: string }).country);
    const provinceEffectsMap = grouped(provinceEffects, (r) => (r as unknown as { region: string }).region);
    const countryMap = new Map<string, { country: string; pv: number; uv: number; rawUsage: number; effectiveUsage: number; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number; webShare: number | null; topEffects: { slug: string; raw: number; effective: number }[] }>();
    for (const row of pageCountryRows) {
      countryMap.set(row.country, { country: row.country, pv: toNum(row.pv), uv: toNum(row.uv), rawUsage: 0, effectiveUsage: 0, webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0, webShare: null, topEffects: [] });
    }
    for (const row of usageCountryRows) {
      const item = countryMap.get(row.country) ?? { country: row.country, pv: 0, uv: 0, rawUsage: 0, effectiveUsage: 0, webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0, webShare: null, topEffects: [] };
      item.rawUsage = toNum(row.raw); item.effectiveUsage = toNum(row.eff);
      item.webRaw = toNum(row.webRaw); item.webEffective = toNum(row.webEff);
      item.mcpRaw = toNum(row.mcpRaw); item.mcpEffective = toNum(row.mcpEff);
      item.webShare = ratio(item.webRaw, item.rawUsage);
      item.topEffects = (countryEffectsMap.get(row.country) ?? []).map((r) => ({ slug: r.slug, raw: toNum(r.raw), effective: toNum(r.eff) }));
      countryMap.set(row.country, item);
    }
    const provinceMap = new Map<string, { region: string; pv: number; uv: number; rawUsage: number; effectiveUsage: number; webRaw: number; mcpRaw: number; topEffects: { slug: string; raw: number; effective: number }[] }>();
    for (const row of pageProvinceRows) {
      provinceMap.set(row.region, { region: row.region, pv: toNum(row.pv), uv: toNum(row.uv), rawUsage: 0, effectiveUsage: 0, webRaw: 0, mcpRaw: 0, topEffects: [] });
    }
    for (const row of usageProvinceRows) {
      const item = provinceMap.get(row.region) ?? { region: row.region, pv: 0, uv: 0, rawUsage: 0, effectiveUsage: 0, webRaw: 0, mcpRaw: 0, topEffects: [] };
      item.rawUsage = toNum(row.raw); item.effectiveUsage = toNum(row.eff); item.webRaw = toNum(row.webRaw); item.mcpRaw = toNum(row.mcpRaw);
      item.topEffects = (provinceEffectsMap.get(row.region) ?? []).map((r) => ({ slug: r.slug, raw: toNum(r.raw), effective: toNum(r.eff) }));
      provinceMap.set(row.region, item);
    }
    const cityMap = new Map<string, { country: string; region: string; city: string; pv: number; uv: number; rawUsage: number; effectiveUsage: number }>();
    for (const row of pageCityRows) {
      const key = row.country + "|" + row.region + "|" + row.city;
      cityMap.set(key, { country: row.country, region: row.region, city: row.city, pv: toNum(row.pv), uv: toNum(row.uv), rawUsage: 0, effectiveUsage: 0 });
    }
    for (const row of usageCityRows) {
      const key = row.country + "|" + row.region + "|" + row.city;
      const item = cityMap.get(key) ?? { country: row.country, region: row.region, city: row.city, pv: 0, uv: 0, rawUsage: 0, effectiveUsage: 0 };
      item.rawUsage = toNum(row.raw); item.effectiveUsage = toNum(row.eff);
      cityMap.set(key, item);
    }
    const page = await this.admin.pageTotals(range.fromDay, range.toDay);
    const starts = await this.admin.trackingStarts();
    const allCountries = Array.from(countryMap.values());
    const sumCountries = (pick: (item: (typeof allCountries)[number]) => number) => allCountries.reduce((total, item) => total + pick(item), 0);
    return {
      range, source,
      countries: Array.from(countryMap.values()).sort((a, b) => b.pv - a.pv || b.rawUsage - a.rawUsage),
      chinaProvinces: Array.from(provinceMap.values()).sort((a, b) => b.pv - a.pv || b.rawUsage - a.rawUsage),
      cities: Array.from(cityMap.values()).sort((a, b) => (b.pv + b.rawUsage) - (a.pv + a.rawUsage)).slice(0, 100),
      totals: {
        pv: page.pv, uv: page.uv,
        webRaw: sumCountries((item) => item.webRaw), webEffective: sumCountries((item) => item.webEffective),
        mcpRaw: sumCountries((item) => item.mcpRaw), mcpEffective: sumCountries((item) => item.mcpEffective),
        rawUsage: sumCountries((item) => item.rawUsage), effectiveUsage: sumCountries((item) => item.effectiveUsage),
      },
      trackingStartAt: starts.trackingStartAt,
      updatedAt: new Date().toISOString(),
    };
  }
}
