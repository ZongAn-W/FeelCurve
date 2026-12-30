import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs } from "../copies/catalog";
import { dayString } from "../analytics/time";
import { assertKnownQuery, resolveRange } from "./range";
import { MCP_CLIENTS, toNum, ratio, type Numeric } from "./shared";
import { AdminService } from "./admin.service";

export const MCP_TOOLS = ["search_effects", "get_effect", "get_effect_prompt"] as const;

@Injectable()
export class McpService {
  constructor(private readonly prisma: PrismaService, private readonly admin: AdminService) {}

  private sql<T>(query: string, ...params: unknown[]) {
    return this.prisma.$queryRawUnsafe<T[]>(query, ...params);
  }

  async report(query: Record<string, unknown>) {
    assertKnownQuery(query, ["range", "from", "to"]);
    const range = resolveRange(query);
    const [toolRows, clientRows, promptClientRows, durationRows, usage, stackRows, variantRows, langRows, effectRows, regionRows, setupRows, seriesRows, usageSeriesRows, recent, starts, searchRows, versionRows] = await Promise.all([
      this.sql<{ tool: string; success: Numeric; calls: Numeric }>(
        "SELECT tool, COUNT(*) AS calls, COALESCE(SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END), 0) AS success FROM McpCallEvent WHERE day BETWEEN ? AND ? GROUP BY tool",
        range.fromDay, range.toDay,
      ),
      this.sql<{ client: string; calls: Numeric; success: Numeric }>(
        "SELECT client, COUNT(*) AS calls, COALESCE(SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END), 0) AS success FROM McpCallEvent " +
          "WHERE day BETWEEN ? AND ? AND tool IN ('search_effects', 'get_effect', 'get_effect_prompt') GROUP BY client",
        range.fromDay, range.toDay,
      ),
      this.sql<{ client: string; raw: Numeric; eff: Numeric }>(
        "SELECT COALESCE(client, 'unknown') AS client, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff " +
          "FROM UsageEvent WHERE source = 'mcp' AND day BETWEEN ? AND ? GROUP BY COALESCE(client, 'unknown')",
        range.fromDay, range.toDay,
      ),
      this.sql<{ durationMs: Numeric | null }>(
        "SELECT durationMs FROM McpCallEvent WHERE day BETWEEN ? AND ? AND tool IN ('search_effects', 'get_effect', 'get_effect_prompt') AND durationMs IS NOT NULL ORDER BY durationMs ASC LIMIT 100000",
        range.fromDay, range.toDay,
      ),
      this.admin.usageTotals(range.fromDay, range.toDay),
      this.sql<{ key: string; raw: Numeric; eff: Numeric }>(
        "SELECT stack AS key, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE source = 'mcp' AND day BETWEEN ? AND ? GROUP BY stack ORDER BY raw DESC",
        range.fromDay, range.toDay,
      ),
      this.sql<{ key: string; raw: Numeric; eff: Numeric }>(
        "SELECT variant AS key, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE source = 'mcp' AND day BETWEEN ? AND ? GROUP BY variant ORDER BY raw DESC",
        range.fromDay, range.toDay,
      ),
      this.sql<{ key: string; raw: Numeric; eff: Numeric }>(
        "SELECT lang AS key, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE source = 'mcp' AND day BETWEEN ? AND ? GROUP BY lang ORDER BY raw DESC",
        range.fromDay, range.toDay,
      ),
      this.sql<{ slug: string; raw: Numeric; eff: Numeric }>(
        "SELECT slug, COUNT(*) AS raw, COALESCE(SUM(CASE WHEN effective = 1 THEN 1 ELSE 0 END), 0) AS eff FROM UsageEvent WHERE source = 'mcp' AND day BETWEEN ? AND ? GROUP BY slug ORDER BY raw DESC LIMIT 20",
        range.fromDay, range.toDay,
      ),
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
      this.prisma.mcpCallEvent.findMany({ where: { day: { gte: range.fromDay, lte: range.toDay } }, orderBy: { occurredAt: "desc" }, take: 30 }),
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
          "GROUP BY client, clientVersion ORDER BY calls DESC, handshakes DESC, client ASC, version ASC LIMIT 100",
        range.fromDay, range.toDay,
      ),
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
    const durations = durationRows.map((row) => toNum(row.durationMs));
    const avgDurationMs = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null;
    const p95DurationMs = durations.length ? durations[Math.min(durations.length - 1, Math.ceil(durations.length * 0.95) - 1)] : null;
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

    const promptClientMap = new Map(promptClientRows.map((row) => [row.client, { raw: toNum(row.raw), effective: toNum(row.eff) }]));
    const clientMap = new Map(clientRows.map((row) => [row.client, row]));
    const clients = [...MCP_CLIENTS, ...clientRows.map((row) => row.client).filter((c) => !(MCP_CLIENTS as readonly string[]).includes(c))]
      .filter((client, index, arr) => arr.indexOf(client) === index)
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
    for (let day = range.fromDay; day <= range.toDay; day++) {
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
      prompts: { raw: usage.mcp.raw, effective: usage.mcp.effective, repeats: usage.mcp.repeats },
      latency: { avgDurationMs, p95DurationMs, samples: durations.length, scope: "Completed and failed tool calls with a recorded duration. Protocol calls excluded." },
      clients,
      clientVersions: versionRows.map((row) => {
        const calls = toNum(row.calls); const success = toNum(row.success);
        return { client: row.client, version: row.version, calls, success, failure: calls - success, successRate: ratio(success, calls), handshakes: toNum(row.handshakes) };
      }),
      setupPage: { path: "/mcp/setup", pv: toNum(setupRows[0]?.pv), uv: toNum(setupRows[0]?.uv) },
      stacks: stackRows.map((row) => ({ key: row.key, raw: toNum(row.raw), effective: toNum(row.eff) })),
      variants: variantRows.map((row) => ({ key: row.key, raw: toNum(row.raw), effective: toNum(row.eff) })),
      langs: langRows.map((row) => ({ key: row.key, raw: toNum(row.raw), effective: toNum(row.eff) })),
      topEffects: effectRows.map((row) => ({ slug: row.slug, raw: toNum(row.raw), effective: toNum(row.eff) })).filter((row) => liveSlugs.has(row.slug)),
      regions: regionRows.map((row) => ({ country: row.country, region: row.region, raw: toNum(row.raw), effective: toNum(row.eff) })),
      series,
      recent: recent.map((row) => ({
        id: row.id, occurredAt: row.occurredAt.toISOString(), tool: row.tool, client: row.client, success: row.success,
        errorCategory: row.errorCategory, durationMs: row.durationMs, slug: row.slug,
        resultCount: row.resultCount, clientVersion: row.clientVersion,
      })),
      trackingStartAt: starts.mcpCallDetailStartAt,
      usageTrackingStartAt: starts.usageDetailStartAt,
      updatedAt: new Date().toISOString(),
    };
  }
}
