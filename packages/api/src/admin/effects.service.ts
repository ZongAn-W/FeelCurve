import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs } from "../copies/catalog";
import { beijingDay, dayStartUtc, dayString } from "../analytics/time";
import { assertKnownQuery, queryString, resolveRange, type ResolvedRange } from "./range";
import { parseOptionalEnum, parseOptionalText, parsePaging, parseSort, toNum, isoDate, ratio, type Numeric } from "./shared";

export const MIN_CONVERSION_VISITORS = 10;

type UsageSlugRow = { slug: string; source: string; raw: Numeric; eff: Numeric; repeats: Numeric };
type PageSlugRow = { slug: string; pv: Numeric; uv: Numeric };
type CountRow = { slug: string; c: Numeric };
type LastUsedRow = { slug: string; last: unknown };
type GrowthRow = { slug: string; recent: Numeric; prior: Numeric };

export type EffectRow = {
  slug: string;
  detailPv: number;
  detailUv: number;
  webRaw: number;
  webEffective: number;
  webRepeats: number;
  mcpRaw: number;
  mcpEffective: number;
  mcpRepeats: number;
  totalRaw: number;
  totalEffective: number;
  repeats: number;
  favorites: number;
  likes: number;
  webConversion: number | null;
  lastUsedAt: string | null;
  growth: number;
  growthPct: number | null;
  legacy?: { webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number };
};

type LegacyCombo = { slug: string; source: string; stack: string; variant: string; lang: string; client: string; raw: number; effective: number };

const EFFECT_SORTS = ["slug", "detailPv", "detailUv", "webRaw", "webEffective", "mcpRaw", "mcpEffective", "totalRaw", "totalEffective", "repeats", "favorites", "likes", "webConversion", "lastUsedAt", "growth"] as const;

@Injectable()
export class EffectsService {
  constructor(private readonly prisma: PrismaService) {}

  private sql<T>(query: string, ...params: unknown[]) {
    return this.prisma.$queryRawUnsafe<T[]>(query, ...params);
  }

  async legacyCombos(): Promise<LegacyCombo[]> {
    const [copies, mcp] = await Promise.all([
      this.prisma.promptCopy.findMany(),
      this.prisma.mcpPromptUse.findMany(),
    ]);
    const rows: LegacyCombo[] = [];
    for (const row of copies) rows.push({ slug: row.slug, source: "web", stack: row.stack, variant: row.variant, lang: row.lang, client: "", raw: row.count, effective: row.effectiveCount });
    for (const row of mcp) rows.push({ slug: row.slug, source: "mcp", stack: row.stack, variant: row.variant, lang: row.lang, client: row.client, raw: row.count, effective: row.effectiveCount });
    return rows.filter((row) => liveSlugs.has(row.slug));
  }

  private async detailCombos(fromDay?: number, toDay?: number): Promise<LegacyCombo[]> {
    const where = fromDay !== undefined && toDay !== undefined ? " WHERE day BETWEEN ? AND ?" : "";
    const params = where ? [fromDay, toDay] : [];
    const rows = await this.sql<{ slug: string; source: string; stack: string; variant: string; lang: string; client: string | null; raw: Numeric; eff: Numeric }>(
      "SELECT slug, source, stack, variant, lang, COALESCE(client, '') AS client, COUNT(*) AS raw, " +
        "COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent" + where +
        " GROUP BY slug, source, stack, variant, lang, COALESCE(client, '')",
      ...params,
    );
    return rows
      .filter((row) => liveSlugs.has(row.slug))
      .map((row) => ({ slug: row.slug, source: row.source, stack: row.stack, variant: row.variant, lang: row.lang, client: row.client ?? "", raw: toNum(row.raw), effective: toNum(row.eff) }));
  }

  private subtractLegacy(totals: LegacyCombo[], details: LegacyCombo[]): LegacyCombo[] {
    const key = (row: LegacyCombo) => [row.slug, row.source, row.stack, row.variant, row.lang, row.client].join("|");
    const detailMap = new Map<string, LegacyCombo>();
    for (const row of details) {
      const k = key(row);
      const existing = detailMap.get(k);
      if (existing) { existing.raw += row.raw; existing.effective += row.effective; }
      else detailMap.set(k, { ...row });
    }
    const result: LegacyCombo[] = [];
    for (const total of totals) {
      const d = detailMap.get(key(total));
      const raw = Math.max(0, total.raw - (d?.raw ?? 0));
      const effective = Math.max(0, total.effective - (d?.effective ?? 0));
      if (raw > 0 || effective > 0) result.push({ ...total, raw, effective });
    }
    return result;
  }

  async computeRows(range: ResolvedRange): Promise<EffectRow[]> {
    const today = beijingDay(Date.now());
    const [usageRows, pageRows, favRows, likeRows, lastRows, growthRows] = await Promise.all([
      this.sql<UsageSlugRow>(
        "SELECT slug, source, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff, " +
          "COALESCE(SUM(CASE WHEN dedupReason IN ('same_day_duplicate', 'window_duplicate') THEN 1 ELSE 0 END), 0) AS repeats " +
          "FROM UsageEvent WHERE day BETWEEN ? AND ? GROUP BY slug, source",
        range.fromDay, range.toDay,
      ),
      this.sql<PageSlugRow>(
        "SELECT effectSlug AS slug, COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent " +
          "WHERE pageType = 'effect' AND effectSlug IS NOT NULL AND day BETWEEN ? AND ? GROUP BY effectSlug",
        range.fromDay, range.toDay,
      ),
      this.sql<CountRow>("SELECT slug, COUNT(*) AS c FROM EffectFavorite GROUP BY slug"),
      this.sql<CountRow>("SELECT slug, COUNT(*) AS c FROM EffectLike GROUP BY slug"),
      this.prisma.usageEvent.groupBy({ by: ["slug"], _max: { occurredAt: true } }),
      this.sql<GrowthRow>(
        "SELECT slug, COALESCE(SUM(CASE WHEN day >= ? THEN 1 ELSE 0 END), 0) AS recent, " +
          "COALESCE(SUM(CASE WHEN day < ? THEN 1 ELSE 0 END), 0) AS prior FROM UsageEvent " +
          "WHERE effective = 1 AND day BETWEEN ? AND ? GROUP BY slug",
        today - 6, today - 6, today - 13, today,
      ),
    ]);
    const map = new Map<string, EffectRow>();
    for (const slug of liveSlugs) {
      map.set(slug, {
        slug, detailPv: 0, detailUv: 0, webRaw: 0, webEffective: 0, webRepeats: 0,
        mcpRaw: 0, mcpEffective: 0, mcpRepeats: 0, totalRaw: 0, totalEffective: 0, repeats: 0,
        favorites: 0, likes: 0, webConversion: null, lastUsedAt: null, growth: 0, growthPct: null,
      });
    }
    for (const row of usageRows) {
      const item = map.get(row.slug);
      if (!item) continue;
      const raw = toNum(row.raw); const effective = toNum(row.eff); const repeats = toNum(row.repeats);
      if (row.source === "web") { item.webRaw += raw; item.webEffective += effective; item.webRepeats += repeats; }
      else if (row.source === "mcp") { item.mcpRaw += raw; item.mcpEffective += effective; item.mcpRepeats += repeats; }
    }
    for (const row of pageRows) {
      const item = map.get(row.slug);
      if (!item) continue;
      item.detailPv += toNum(row.pv); item.detailUv += toNum(row.uv);
    }
    for (const row of favRows) { const item = map.get(row.slug); if (item) item.favorites = toNum(row.c); }
    for (const row of likeRows) { const item = map.get(row.slug); if (item) item.likes = toNum(row.c); }
    for (const row of lastRows) { const item = map.get(row.slug); if (item) item.lastUsedAt = isoDate(row._max.occurredAt); }
    const growthMap = new Map<string, { recent: number; prior: number }>();
    for (const row of growthRows) growthMap.set(row.slug, { recent: toNum(row.recent), prior: toNum(row.prior) });

    if (range.isAll) {
      const [legacy, detailAll] = await Promise.all([this.legacyCombos(), this.detailCombos()]);
      const legacyRows = this.subtractLegacy(legacy, detailAll);
      for (const row of legacyRows) {
        const item = map.get(row.slug);
        if (!item) continue;
        item.legacy = item.legacy ?? { webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0 };
        if (row.source === "web") { item.legacy.webRaw += row.raw; item.legacy.webEffective += row.effective; item.webRaw += row.raw; item.webEffective += row.effective; }
        else { item.legacy.mcpRaw += row.raw; item.legacy.mcpEffective += row.effective; item.mcpRaw += row.raw; item.mcpEffective += row.effective; }
      }
    }
    const rows = Array.from(map.values()).map((item) => {
      item.totalRaw = item.webRaw + item.mcpRaw;
      item.totalEffective = item.webEffective + item.mcpEffective;
      item.repeats = item.webRepeats + item.mcpRepeats;
      item.webConversion = item.detailUv > 0 ? ratio(item.webEffective, item.detailUv) : null;
      const g = growthMap.get(item.slug);
      item.growth = g ? g.recent - g.prior : 0;
      item.growthPct = g && g.prior > 0 ? (g.recent - g.prior) / g.prior : null;
      return item;
    });
    return rows;
  }

  private applySource(rows: EffectRow[], source: string): EffectRow[] {
    if (source === "all") return rows;
    return rows
      .filter((row) => (source === "web" ? row.webRaw > 0 || row.webEffective > 0 : row.mcpRaw > 0 || row.mcpEffective > 0))
      .map((row) => {
        const copy: EffectRow = { ...row };
        if (source === "web") {
          copy.mcpRaw = 0; copy.mcpEffective = 0; copy.mcpRepeats = 0;
          if (copy.legacy) copy.legacy = { ...copy.legacy, mcpRaw: 0, mcpEffective: 0 };
        } else {
          copy.webRaw = 0; copy.webEffective = 0; copy.webRepeats = 0;
          if (copy.legacy) copy.legacy = { ...copy.legacy, webRaw: 0, webEffective: 0 };
        }
        copy.totalRaw = copy.webRaw + copy.mcpRaw;
        copy.totalEffective = copy.webEffective + copy.mcpEffective;
        copy.repeats = copy.webRepeats + copy.mcpRepeats;
        return copy;
      });
  }

  private rankings(rows: EffectRow[]) {
    const top = (list: EffectRow[], value: (row: EffectRow) => number | null, limit = 5) =>
      list
        .map((row) => ({ slug: row.slug, value: value(row) }))
        .filter((entry) => entry.value !== null && (entry.value as number) > 0)
        .sort((a, b) => (b.value as number) - (a.value as number))
        .slice(0, limit);
    const sampled = rows.filter((row) => row.detailUv >= MIN_CONVERSION_VISITORS && row.webConversion !== null && row.webRaw > 0);
    const unused = [...rows].sort((a, b) => {
      if (!a.lastUsedAt && !b.lastUsedAt) return 0;
      if (!a.lastUsedAt) return -1;
      if (!b.lastUsedAt) return 1;
      return a.lastUsedAt < b.lastUsedAt ? -1 : a.lastUsedAt > b.lastUsedAt ? 1 : 0;
    });
    return {
      most_used: top(rows, (r) => r.totalEffective),
      most_web: top(rows, (r) => r.webEffective),
      most_mcp: top(rows, (r) => r.mcpEffective),
      most_viewed: top(rows, (r) => r.detailPv),
      most_favorited: top(rows, (r) => r.favorites),
      most_liked: top(rows, (r) => r.likes),
      highest_conversion: top(sampled, (r) => r.webConversion),
      fastest_growth: top(rows.filter((r) => r.growth > 0), (r) => r.growth),
      high_views_low_usage: sampled
        .filter((r) => (r.webConversion ?? 0) < 0.5)
        .sort((a, b) => b.detailPv - a.detailPv || (a.webConversion ?? 1) - (b.webConversion ?? 1))
        .slice(0, 5)
        .map((row) => ({ slug: row.slug, value: row.webConversion })),
      long_unused: unused.slice(0, 5).map((row) => ({ slug: row.slug, value: row.lastUsedAt })),
    };
  }

  async list(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to", "q", "slugs", "source", "sort", "order", "page", "pageSize"]);
    const range = resolveRange(query);
    const source = parseOptionalEnum(query.source, ["all", "web", "mcp"], "source") ?? "all";
    const search = parseOptionalText(query.q, "q", 80)?.toLowerCase();
    const rawSlugs = parseOptionalText(query.slugs, "slugs", 2000);
    if (rawSlugs && !/^[a-z0-9-]+(,[a-z0-9-]+)*$/.test(rawSlugs)) throw new BadRequestException("INVALID_SLUGS");
    const slugFilter = rawSlugs ? new Set(rawSlugs.split(",").filter((slug) => liveSlugs.has(slug))) : null;
    const { sort, order } = parseSort(query, EFFECT_SORTS, "totalEffective");
    const paging = parsePaging(query, 20, 100);
    const rows = this.applySource(await this.computeRows(range), source);
    const rankings = this.rankings(rows);
    let filtered = rows;
    if (search) filtered = filtered.filter((row) => row.slug.includes(search) || Boolean(slugFilter && slugFilter.has(row.slug)));
    if (slugFilter) filtered = filtered.filter((row) => slugFilter.has(row.slug));
    const compare = (a: EffectRow, b: EffectRow): number => {
      if (sort === "slug") return a.slug.localeCompare(b.slug) * (order === "asc" ? 1 : -1);
      if (sort === "lastUsedAt") {
        if (!a.lastUsedAt && !b.lastUsedAt) return 0;
        if (!a.lastUsedAt) return 1;
        if (!b.lastUsedAt) return -1;
        return (a.lastUsedAt < b.lastUsedAt ? -1 : 1) * (order === "asc" ? 1 : -1);
      }
      const av = a[sort as keyof EffectRow];
      const bv = b[sort as keyof EffectRow];
      const an = av === null || av === undefined ? null : Number(av);
      const bn = bv === null || bv === undefined ? null : Number(bv);
      if (an === null && bn === null) return 0;
      if (an === null) return 1;
      if (bn === null) return -1;
      return (an - bn) * (order === "asc" ? 1 : -1);
    };
    const sorted = [...filtered].sort(compare);
    const total = sorted.length;
    const pageRows = sorted.slice(paging.skip, paging.skip + paging.take);
    const starts = await this.usageTrackingStart();
    return {
      range, rows: pageRows, total, page: paging.page, pageSize: paging.pageSize,
      rankings, source, minima: { conversionVisitors: MIN_CONVERSION_VISITORS },
      legacyNote: range.isAll ? "All-time rows add historical PromptCopy and McpPromptUse aggregates that predate event detail." : null,
      trackingStartAt: starts,
      updatedAt: new Date().toISOString(),
    };
  }

  private async usageTrackingStart() {
    const row = await this.prisma.usageEvent.findFirst({ orderBy: { occurredAt: "asc" }, select: { occurredAt: true } });
    return row?.occurredAt?.toISOString() ?? null;
  }

  async detail(slug: string, query: Record<string, unknown>) {
    if (!liveSlugs.has(slug)) throw new NotFoundException("EFFECT_NOT_FOUND");
    assertKnownQuery(query, ["range", "from", "to"]);
    const range = resolveRange(query);
    const allRows = await this.computeRows(range);
    const row = allRows.find((item) => item.slug === slug);
    if (!row) throw new NotFoundException("EFFECT_NOT_FOUND");
    const trackingStartAt = await this.usageTrackingStart();
    const [comboRows, countryRows, regionRows, sourceRows, recent, hourlyEvents, usageByDay] = await Promise.all([
      range.isAll ? this.rangeCombos(slug) : this.rangeCombos(slug, range.fromDay, range.toDay),
      this.sql<{ country: string; raw: Numeric; eff: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE slug = ? AND day BETWEEN ? AND ? GROUP BY COALESCE(country, 'unknown') ORDER BY raw DESC",
        slug, range.fromDay, range.toDay,
      ),
      this.sql<{ country: string; region: string; raw: Numeric; eff: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COALESCE(region, 'unknown') AS region, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE slug = ? AND day BETWEEN ? AND ? GROUP BY COALESCE(country, 'unknown'), COALESCE(region, 'unknown') ORDER BY raw DESC",
        slug, range.fromDay, range.toDay,
      ),
      this.sql<{ source: string; surface: string | null; client: string | null; raw: Numeric; eff: Numeric }>(
        "SELECT source, surface, client, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE slug = ? AND day BETWEEN ? AND ? GROUP BY source, surface, client",
        slug, range.fromDay, range.toDay,
      ),
      this.prisma.usageEvent.findMany({ where: { slug, day: { gte: range.fromDay, lte: range.toDay } }, orderBy: { occurredAt: "desc" }, take: 20 }),
      this.prisma.usageEvent.findMany({ where: { slug, day: { gte: range.fromDay, lte: range.toDay } }, select: { occurredAt: true } }),
      this.sql<{ day: Numeric; source: string; raw: Numeric; eff: Numeric }>(
        "SELECT day, source, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE slug = ? AND day BETWEEN ? AND ? GROUP BY day, source ORDER BY day",
        slug, range.fromDay, range.toDay,
      ),
    ]);
    const hourly = Array.from({ length: 24 }, (_, hour) => ({ hour, raw: 0, effective: 0 }));
    for (const event of hourlyEvents) {
      const hour = Math.floor((event.occurredAt.getTime() + 8 * 3600000) / 3600000) % 24;
      hourly[hour].raw += 1;
    }
    if (comboRows.some((item) => item.effective > 0)) {
      const effectiveIds = await this.prisma.usageEvent.findMany({ where: { slug, day: { gte: range.fromDay, lte: range.toDay }, effective: true }, select: { occurredAt: true } });
      for (const event of effectiveIds) {
        const hour = Math.floor((event.occurredAt.getTime() + 8 * 3600000) / 3600000) % 24;
        hourly[hour].effective += 1;
      }
    }
    const stackMap = new Map<string, { stack: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number }>();
    const variantMap = new Map<string, { variant: string; raw: number; effective: number }>();
    const langMap = new Map<string, { lang: string; raw: number; effective: number }>();
    const surfaceMap = new Map<string, { source: string; key: string; raw: number; effective: number }>();
    for (const item of comboRows) {
      const s = stackMap.get(item.stack) ?? { stack: item.stack, webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0 };
      if (item.source === "web") { s.webRaw += item.raw; s.webEffective += item.effective; } else { s.mcpRaw += item.raw; s.mcpEffective += item.effective; }
      stackMap.set(item.stack, s);
      const v = variantMap.get(item.variant) ?? { variant: item.variant, raw: 0, effective: 0 };
      v.raw += item.raw; v.effective += item.effective; variantMap.set(item.variant, v);
      const l = langMap.get(item.lang) ?? { lang: item.lang, raw: 0, effective: 0 };
      l.raw += item.raw; l.effective += item.effective; langMap.set(item.lang, l);
    }
    for (const item of sourceRows) {
      const key = item.source === "web" ? item.surface ?? "other" : item.client ?? "unknown";
      const s = surfaceMap.get(item.source + ":" + key) ?? { source: item.source, key, raw: 0, effective: 0 };
      s.raw += toNum(item.raw); s.effective += toNum(item.eff); surfaceMap.set(item.source + ":" + key, s);
    }
    const seriesMap = new Map<number, { day: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number }>();
    for (const item of usageByDay) {
      const day = toNum(item.day);
      const entry = seriesMap.get(day) ?? { day: dayString(day), webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0 };
      if (item.source === "web") { entry.webRaw += toNum(item.raw); entry.webEffective += toNum(item.eff); }
      else { entry.mcpRaw += toNum(item.raw); entry.mcpEffective += toNum(item.eff); }
      seriesMap.set(day, entry);
    }
    const series: { day: string; webRaw: number; webEffective: number; mcpRaw: number; mcpEffective: number }[] = [];
    for (let day = range.fromDay; day <= range.toDay; day++) {
      const date = dayString(day);
      series.push(seriesMap.get(day) ?? { day: date, webRaw: 0, webEffective: 0, mcpRaw: 0, mcpEffective: 0 });
    }
    return {
      slug, range, row,
      series,
      sources: Array.from(surfaceMap.values()),
      stacks: Array.from(stackMap.values()),
      variants: Array.from(variantMap.values()),
      langs: Array.from(langMap.values()),
      countries: countryRows.map((item) => ({ country: item.country, raw: toNum(item.raw), effective: toNum(item.eff) })),
      regions: regionRows.map((item) => ({ country: item.country, region: item.region, raw: toNum(item.raw), effective: toNum(item.eff) })),
      hourly,
      recent: recent.map((event) => ({
        id: event.id, occurredAt: event.occurredAt.toISOString(), source: event.source, surface: event.surface, client: event.client,
        stack: event.stack, variant: event.variant, lang: event.lang, country: event.country, region: event.region,
        city: event.city, effective: event.effective, dedupReason: event.dedupReason, authenticated: event.authenticated,
      })),
      legacyBreakdown: range.isAll ? await this.legacyBreakdown(slug) : [],
      trackingStartAt,
      legacyNote: range.isAll ? "Stack, variant and language totals include historical aggregates for this effect." : null,
      updatedAt: new Date().toISOString(),
    };
  }

  async rangeCombos(slug: string, fromDay?: number, toDay?: number): Promise<LegacyCombo[]> {
    if (fromDay === undefined || toDay === undefined) {
      // Original aggregate tables already equal detail plus residual legacy; use them directly for all time.
      return (await this.legacyCombos()).filter((r) => r.slug === slug);
    }
    return (await this.detailCombos(fromDay, toDay)).filter((r) => r.slug === slug);
  }

  async detailCombosForExport(fromDay: number, toDay: number): Promise<LegacyCombo[]> {
    return this.detailCombos(fromDay, toDay);
  }

  async exportRows(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to", "q", "slugs", "source", "sort", "order"]);
    const range = resolveRange(query);
    const source = parseOptionalEnum(query.source, ["all", "web", "mcp"], "source") ?? "all";
    const search = parseOptionalText(query.q, "q", 80)?.toLowerCase();
    const rawSlugs = parseOptionalText(query.slugs, "slugs", 2000);
    if (rawSlugs && !/^[a-z0-9-]+(,[a-z0-9-]+)*$/.test(rawSlugs)) throw new BadRequestException("INVALID_SLUGS");
    const slugFilter = rawSlugs ? new Set(rawSlugs.split(",").filter((slug) => liveSlugs.has(slug))) : null;
    const { sort, order } = parseSort(query, EFFECT_SORTS, "totalEffective");
    const rows = this.applySource(await this.computeRows(range), source);
    let filtered = rows;
    if (search) filtered = filtered.filter((row) => row.slug.includes(search) || Boolean(slugFilter && slugFilter.has(row.slug)));
    if (slugFilter) filtered = filtered.filter((row) => slugFilter.has(row.slug));
    const sorted = [...filtered].sort((a, b) => {
      if (sort === "slug") return a.slug.localeCompare(b.slug) * (order === "asc" ? 1 : -1);
      if (sort === "lastUsedAt") {
        if (!a.lastUsedAt && !b.lastUsedAt) return 0;
        if (!a.lastUsedAt) return 1;
        if (!b.lastUsedAt) return -1;
        return (a.lastUsedAt < b.lastUsedAt ? -1 : 1) * (order === "asc" ? 1 : -1);
      }
      const av = a[sort as keyof EffectRow];
      const bv = b[sort as keyof EffectRow];
      const an = av === null || av === undefined ? null : Number(av);
      const bn = bv === null || bv === undefined ? null : Number(bv);
      if (an === null && bn === null) return 0;
      if (an === null) return 1;
      if (bn === null) return -1;
      return (an - bn) * (order === "asc" ? 1 : -1);
    });
    return { rows: sorted, range, source };
  }

  async legacyBreakdown(slug: string) {
    const [legacy, detailAll] = await Promise.all([
      this.legacyCombos().then((rows) => rows.filter((r) => r.slug === slug)),
      this.detailCombos().then((rows) => rows.filter((r) => r.slug === slug)),
    ]);
    return this.subtractLegacy(legacy, detailAll);
  }
}
