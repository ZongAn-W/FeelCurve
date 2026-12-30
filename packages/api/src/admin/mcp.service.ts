import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs } from "../copies/catalog";
import { beijingDay, dayString } from "../analytics/time";
import { assertKnownQuery, resolveRange } from "./range";
import { MCP_CLIENTS, toNum, ratio, parseOptionalBoolean, parseOptionalEnum, parsePaging, type Numeric } from "./shared";
import { AdminService } from "./admin.service";

export const MCP_TOOLS = ["search_effects", "get_effect", "get_effect_prompt"] as const;
const CALL_KINDS = [...MCP_TOOLS, "protocol:initialize", "protocol:tools_list", "protocol:other"];
const CALL_ERRORS = ["invalid_input", "not_found", "unknown_tool", "internal"];
const CALL_FIELDS = {
  id: true, occurredAt: true, tool: true, client: true, success: true, errorCategory: true,
  durationMs: true, slug: true, resultCount: true, clientVersion: true,
} as const;
type PromptGroup = { key: string; raw: Numeric; eff: Numeric };

// The telemetry writer rounds durations to 0–60,000 ms. Counting each distinct
// duration keeps the full distribution without loading one row per call.
function latencyStats(rows: { durationMs: Numeric; frequency: Numeric }[]) {
  let samples = 0;
  let sum = 0;
  for (const row of rows) {
    const frequency = toNum(row.frequency);
    samples += frequency;
    sum += toNum(row.durationMs) * frequency;
  }
  const rank = Math.ceil(samples * 0.95);
  let seen = 0;
  let p95DurationMs: number | null = null;
  for (const row of rows) {
    seen += toNum(row.frequency);
    if (seen >= rank) {
      p95DurationMs = toNum(row.durationMs);
      break;
    }
  }
  return {
    avgDurationMs: samples ? Math.round(sum / samples) : null,
    p95DurationMs, samples, scope: "Completed and failed tool calls with a recorded duration. Protocol calls excluded.",
  };
}

@Injectable()
export class McpService {
  constructor(private readonly prisma: PrismaService, private readonly admin: AdminService) {}

  private sql<T>(query: string, ...params: unknown[]) {
    return this.prisma.$queryRawUnsafe<T[]>(query, ...params);
  }

  async calls(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to", "tool", "client", "success", "errorCategory", "page", "pageSize"]);
    const range = resolveRange(query);
    const { page, pageSize, skip, take } = parsePaging(query, 30);
    const where: Prisma.McpCallEventWhereInput = {
      day: { gte: range.fromDay, lte: range.toDay },
      tool: parseOptionalEnum(query.tool, CALL_KINDS, "tool"),
      client: parseOptionalEnum(query.client, MCP_CLIENTS, "client"),
      success: parseOptionalBoolean(query.success, "success"),
      errorCategory: parseOptionalEnum(query.errorCategory, CALL_ERRORS, "error_category"),
    };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.mcpCallEvent.count({ where }),
      this.prisma.mcpCallEvent.findMany({
        where, select: CALL_FIELDS, orderBy: [{ occurredAt: "desc" }, { id: "desc" }], skip, take,
      }),
    ]);
    return { range, rows, page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
  }

  async report(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to"]);
    const range = resolveRange(query);
    // The cumulative table already includes every retained event. Dates,
    // locations and duplicate reasons are known only for detail rows.
    const prompts = range.isAll
      ? Prisma.sql`SELECT slug, client, stack, variant, lang, count AS raw, effectiveCount AS eff FROM McpPromptUse`
      : Prisma.sql`SELECT slug, client, stack, variant, lang, 1 AS raw, effective AS eff FROM UsageEvent
          WHERE source = 'mcp' AND day BETWEEN ${range.fromDay} AND ${range.toDay}`;
    const byDimension = (dimension: Prisma.Sql, limit = Prisma.empty) => this.prisma.$queryRaw<PromptGroup[]>`
      SELECT ${dimension} AS key, SUM(raw) AS raw, SUM(eff) AS eff FROM (${prompts})
      GROUP BY 1 ORDER BY raw DESC, key ASC ${limit}`;
    const [toolRows, clientRows, promptClientRows, durationRows, repeats, stackRows, variantRows, langRows, effectRows, regionRows, setupRows, seriesRows, usageSeriesRows, recent, starts, searchRows, versionRows, firstPrompt] = await Promise.all([
      this.sql<{ tool: string; success: Numeric; calls: Numeric }>(
        "SELECT tool, COUNT(*) AS calls, COALESCE(SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END), 0) AS success FROM McpCallEvent WHERE day BETWEEN ? AND ? GROUP BY tool",
        range.fromDay, range.toDay,
      ),
      this.sql<{ client: string; calls: Numeric; success: Numeric }>(
        "SELECT client, COUNT(*) AS calls, COALESCE(SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END), 0) AS success FROM McpCallEvent " +
          "WHERE day BETWEEN ? AND ? AND tool IN ('search_effects', 'get_effect', 'get_effect_prompt') GROUP BY client",
        range.fromDay, range.toDay,
      ),
      byDimension(Prisma.sql`COALESCE(client, 'unknown')`),
      this.sql<{ durationMs: Numeric; frequency: Numeric }>(
        "SELECT durationMs, COUNT(*) AS frequency FROM McpCallEvent WHERE day BETWEEN ? AND ? " +
          "AND tool IN ('search_effects', 'get_effect', 'get_effect_prompt') AND durationMs IS NOT NULL GROUP BY durationMs ORDER BY durationMs",
        range.fromDay, range.toDay,
      ),
      this.prisma.usageEvent.count({
        where: { source: "mcp", day: { gte: range.fromDay, lte: range.toDay }, dedupReason: { in: ["same_day_duplicate", "window_duplicate"] } },
      }),
      byDimension(Prisma.sql`stack`),
      byDimension(Prisma.sql`variant`),
      byDimension(Prisma.sql`lang`),
      byDimension(Prisma.sql`slug`, Prisma.sql`LIMIT 20`),
      this.sql<{ country: string; region: string; raw: Numeric; eff: Numeric }>(
        "SELECT COALESCE(country, 'unknown') AS country, COALESCE(region, 'unknown') AS region, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE source = 'mcp' AND day BETWEEN ? AND ? GROUP BY COALESCE(country, 'unknown'), COALESCE(region, 'unknown') ORDER BY raw DESC LIMIT 30",
        range.fromDay, range.toDay,
      ),
      this.sql<{ pv: Numeric; uv: Numeric }>(
        "SELECT COUNT(*) AS pv, COUNT(DISTINCT visitorMarker) AS uv FROM PageViewEvent WHERE pagePath = '/mcp/setup' AND day BETWEEN ? AND ?",
        range.fromDay, range.toDay,
      ),
      this.sql<{ day: Numeric; kind: string; calls: Numeric; success: Numeric; searchTracked: Numeric; zeroResultSearches: Numeric }>(
        "SELECT day, CASE WHEN tool LIKE 'protocol:%' THEN 'protocol' ELSE tool END AS kind, COUNT(*) AS calls, " +
          "COALESCE(SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END), 0) AS success, " +
          "COALESCE(SUM(CASE WHEN tool = 'search_effects' AND success = 1 AND resultCount IS NOT NULL THEN 1 ELSE 0 END), 0) AS searchTracked, " +
          "COALESCE(SUM(CASE WHEN tool = 'search_effects' AND success = 1 AND resultCount = 0 THEN 1 ELSE 0 END), 0) AS zeroResultSearches " +
          "FROM McpCallEvent WHERE day BETWEEN ? AND ? GROUP BY day, kind",
        range.fromDay, range.toDay,
      ),
      this.sql<{ day: Numeric; raw: Numeric; eff: Numeric }>(
        "SELECT day, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent " +
          "WHERE source = 'mcp' AND day BETWEEN ? AND ? GROUP BY day",
        range.fromDay, range.toDay,
      ),
      this.prisma.mcpCallEvent.findMany({ where: { day: { gte: range.fromDay, lte: range.toDay } }, select: CALL_FIELDS, orderBy: [{ occurredAt: "desc" }, { id: "desc" }], take: 30 }),
      this.admin.trackingStarts(),
      this.sql<{ tracked: Numeric; withResults: Numeric; zeroResults: Numeric; totalResults: Numeric; maxResults: Numeric | null }>(
        "SELECT COUNT(*) AS tracked, " +
          "COALESCE(SUM(CASE WHEN resultCount > 0 THEN 1 ELSE 0 END), 0) AS withResults, " +
          "COALESCE(SUM(CASE WHEN resultCount = 0 THEN 1 ELSE 0 END), 0) AS zeroResults, " +
          "COALESCE(SUM(resultCount), 0) AS totalResults, MAX(resultCount) AS maxResults " +
          "FROM McpCallEvent WHERE day BETWEEN ? AND ? AND tool = 'search_effects' AND success = 1 AND resultCount IS NOT NULL",
        range.fromDay, range.toDay,
      ),
      this.sql<{ client: string; version: string; calls: Numeric; success: Numeric; handshakes: Numeric }>(
        "SELECT client, clientVersion AS version, " +
          "COALESCE(SUM(CASE WHEN tool IN ('search_effects', 'get_effect', 'get_effect_prompt') THEN 1 ELSE 0 END), 0) AS calls, " +
          "COALESCE(SUM(CASE WHEN tool IN ('search_effects', 'get_effect', 'get_effect_prompt') AND success = 1 THEN 1 ELSE 0 END), 0) AS success, " +
          "COALESCE(SUM(CASE WHEN tool = 'protocol:initialize' THEN 1 ELSE 0 END), 0) AS handshakes " +
          "FROM McpCallEvent WHERE day BETWEEN ? AND ? AND clientVersion IS NOT NULL " +
          "GROUP BY client, clientVersion ORDER BY calls DESC, handshakes DESC, client ASC, version ASC",
        range.fromDay, range.toDay,
      ),
      this.prisma.usageEvent.findFirst({ where: { source: "mcp" }, orderBy: { occurredAt: "asc" }, select: { occurredAt: true } }),
    ]);

    const tools: Record<string, { calls: number; success: number; failure: number; successRate: number | null }> = {};
    for (const name of MCP_TOOLS) tools[name] = { calls: 0, success: 0, failure: 0, successRate: null };
    const protocol = { initialize: 0, toolsList: 0, other: 0, total: 0 };
    for (const row of toolRows) {
      const calls = toNum(row.calls); const success = toNum(row.success); const failure = calls - success;
      if (row.tool === "protocol:initialize") protocol.initialize += calls;
      else if (row.tool === "protocol:tools_list") protocol.toolsList += calls;
      else if (row.tool === "protocol:other") protocol.other += calls;
      else if (row.tool in tools) {
        tools[row.tool].calls += calls; tools[row.tool].success += success; tools[row.tool].failure += failure;
      }
    }
    for (const name of MCP_TOOLS) tools[name].successRate = ratio(tools[name].success, tools[name].calls);
    protocol.total = protocol.initialize + protocol.toolsList + protocol.other;
    const totalToolCalls = MCP_TOOLS.reduce((sum, name) => sum + tools[name].calls, 0);
    const successCalls = MCP_TOOLS.reduce((sum, name) => sum + tools[name].success, 0);
    const failureCalls = totalToolCalls - successCalls;
    const searchTracked = toNum(searchRows[0]?.tracked);
    const searchWithResults = toNum(searchRows[0]?.withResults);
    const searchZeroResults = toNum(searchRows[0]?.zeroResults);
    const searchTotalResults = toNum(searchRows[0]?.totalResults);
    const searchStats = {
      successCalls: tools.search_effects.success,
      tracked: searchTracked,
      untracked: Math.max(0, tools.search_effects.success - searchTracked),
      withResults: searchWithResults,
      zeroResults: searchZeroResults,
      zeroResultRate: ratio(searchZeroResults, searchTracked),
      totalResults: searchTotalResults,
      avgResults: searchTracked > 0 ? Math.round((searchTotalResults / searchTracked) * 10) / 10 : null,
      maxResults: searchRows[0]?.maxResults === null || searchRows[0]?.maxResults === undefined ? null : toNum(searchRows[0].maxResults),
      detailCalls: tools.get_effect.calls,
      searchToDetailRate: ratio(tools.get_effect.calls, tools.search_effects.success),
    };

    const promptClientMap = new Map(promptClientRows.map((row) => [row.key, { raw: toNum(row.raw), effective: toNum(row.eff) }]));
    const clientMap = new Map(clientRows.map((row) => [row.client, row]));
    const clients = Array.from(new Set([...MCP_CLIENTS, ...clientMap.keys(), ...promptClientMap.keys()]))
      .map((client) => {
        const row = clientMap.get(client);
        const calls = toNum(row?.calls); const success = toNum(row?.success);
        const prompt = promptClientMap.get(client) ?? { raw: 0, effective: 0 };
        return {
          client, calls, success, failure: calls - success, successRate: ratio(success, calls),
          promptGets: prompt.raw, promptEffective: prompt.effective,
        };
      });

    const seriesMap = new Map<number, { toolCalls: number; toolSuccess: number; protocolCalls: number; searchCalls: number; searchTracked: number; zeroResultSearches: number; getEffectCalls: number; getPromptCalls: number }>();
    for (const row of seriesRows) {
      const day = toNum(row.day);
      const item = seriesMap.get(day) ?? { toolCalls: 0, toolSuccess: 0, protocolCalls: 0, searchCalls: 0, searchTracked: 0, zeroResultSearches: 0, getEffectCalls: 0, getPromptCalls: 0 };
      const calls = toNum(row.calls); const success = toNum(row.success);
      if (row.kind === "protocol") item.protocolCalls += calls;
      else {
        item.toolCalls += calls; item.toolSuccess += success;
        if (row.kind === "search_effects") item.searchCalls += calls;
        else if (row.kind === "get_effect") item.getEffectCalls += calls;
        else if (row.kind === "get_effect_prompt") item.getPromptCalls += calls;
      }
      item.searchTracked += toNum(row.searchTracked);
      item.zeroResultSearches += toNum(row.zeroResultSearches);
      seriesMap.set(day, item);
    }
    const usageSeriesMap = new Map(usageSeriesRows.map((row) => [toNum(row.day), { raw: toNum(row.raw), effective: toNum(row.eff) }]));
    const series: { day: string; toolCalls: number; toolSuccess: number; toolFailure: number; protocolCalls: number; searchCalls: number; searchTracked: number; zeroResultSearches: number; getEffectCalls: number; getPromptCalls: number; promptRaw: number; promptEffective: number }[] = [];
    const firstCallDay = starts.mcpCallDetailStartAt ? beijingDay(Date.parse(starts.mcpCallDetailStartAt)) : range.toDay + 1;
    const firstPromptDay = firstPrompt ? beijingDay(firstPrompt.occurredAt.getTime()) : range.toDay + 1;
    const seriesStart = range.isAll ? Math.min(firstCallDay, firstPromptDay) : range.fromDay;
    for (let day = seriesStart; day <= range.toDay; day++) {
      const item = seriesMap.get(day) ?? { toolCalls: 0, toolSuccess: 0, protocolCalls: 0, searchCalls: 0, searchTracked: 0, zeroResultSearches: 0, getEffectCalls: 0, getPromptCalls: 0 };
      const prompt = usageSeriesMap.get(day) ?? { raw: 0, effective: 0 };
      series.push({ day: dayString(day), ...item, toolFailure: Math.max(0, item.toolCalls - item.toolSuccess), promptRaw: prompt.raw, promptEffective: prompt.effective });
    }

    return {
      range,
      calls: {
        totalToolCalls, successCalls, failureCalls, successRate: ratio(successCalls, totalToolCalls),
        searchEffects: tools.search_effects,
        getEffect: tools.get_effect,
        getEffectPrompt: tools.get_effect_prompt,
        protocol,
        totalIncludingProtocol: totalToolCalls + protocol.total,
      },
      search: searchStats,
      prompts: {
        raw: clients.reduce((sum, row) => sum + row.promptGets, 0),
        effective: clients.reduce((sum, row) => sum + row.promptEffective, 0),
        repeats,
      },
      latency: latencyStats(durationRows),
      clients,
      clientVersions: versionRows.map((row) => {
        const calls = toNum(row.calls); const success = toNum(row.success);
        return { client: row.client, version: row.version, calls, success, failure: calls - success, successRate: ratio(success, calls), handshakes: toNum(row.handshakes) };
      }),
      setupPage: { path: "/mcp/setup", pv: toNum(setupRows[0]?.pv), uv: toNum(setupRows[0]?.uv) },
      stacks: stackRows.map((row) => ({ key: row.key, raw: toNum(row.raw), effective: toNum(row.eff) })),
      variants: variantRows.map((row) => ({ key: row.key, raw: toNum(row.raw), effective: toNum(row.eff) })),
      langs: langRows.map((row) => ({ key: row.key, raw: toNum(row.raw), effective: toNum(row.eff) })),
      topEffects: effectRows.map((row) => ({ slug: row.key, raw: toNum(row.raw), effective: toNum(row.eff) })).filter((row) => liveSlugs.has(row.slug)),
      regions: regionRows.map((row) => ({ country: row.country, region: row.region, raw: toNum(row.raw), effective: toNum(row.eff) })),
      series,
      recent: recent.map((row) => ({
        id: row.id, occurredAt: row.occurredAt.toISOString(), tool: row.tool, client: row.client, success: row.success,
        errorCategory: row.errorCategory, durationMs: row.durationMs, slug: row.slug,
        resultCount: row.resultCount, clientVersion: row.clientVersion,
      })),
      trackingStartAt: starts.mcpCallDetailStartAt,
      usageTrackingStartAt: firstPrompt?.occurredAt.toISOString() ?? null,
      updatedAt: new Date().toISOString(),
    };
  }
}
