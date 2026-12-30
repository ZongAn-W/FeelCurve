import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { dayString, formatBeijing } from "../analytics/time";
import { queryString, resolveRange, type ResolvedRange } from "./range";
import { loadStackCombos } from "./stack-combos";
import { parseSort, USAGE_EXPORT_LIMIT } from "./shared";
import { csvLine, UTF8_BOM } from "./csv";
import { UsageService, USAGE_SORTS } from "./usage.service";
import { EffectsService } from "./effects.service";
import { ContentService } from "./content.service";
import { McpService } from "./mcp.service";
import { AdminService } from "./admin.service";

type Lang = "zh" | "en";
type Row = (string | number | boolean | null | undefined)[];

const T = {
  zh: {
    records: "记录", time: "时间（北京时间）", effect: "组件", slug: "组件标识", eventType: "事件类型", channel: "渠道 / 入口",
    source: "来源", client: "客户端", country: "国家或地区", region: "省份或州", city: "城市", stack: "技术栈",
    variant: "提示词版本", lang: "提示词语言", auth: "已登录", device: "设备类型", browser: "浏览器", os: "操作系统",
    effective: "计入有效使用", dedup: "去重状态", reason: "去重原因", raw: "原始次数", effectiveCount: "有效次数",
    repeats: "重复次数", favorites: "收藏数", likes: "点赞数", detailPv: "详情页浏览量", detailUv: "详情页访客数",
    conversion: "人均有效复制", lastUsed: "最近使用时间", growth: "近 7 天有效使用变化", legacyWebRaw: "历史网页原始",
    legacyWebEff: "历史网页有效", legacyMcpRaw: "历史 MCP 原始", legacyMcpEff: "历史 MCP 有效", webRaw: "网页原始",
    webEff: "网页有效", mcpRaw: "MCP 原始", mcpEff: "MCP 有效", totalRaw: "总原始", totalEff: "总有效",
    pagePath: "页面路径", pageName: "页面名称", pageType: "页面类型", pv: "浏览量 PV", uv: "独立访客 UV", sessions: "会话数",
    viewsPerVisitor: "人均浏览次数", avgEngaged: "平均有效停留（秒）", bounce: "跳出率", entries: "入口访问", exits: "退出访问",
    webCopies: "网页提示词复制", pageConversion: "人均网页复制次数", lastVisit: "最近访问时间", scope: "范围",
    topEffects: "热门组件", webShare: "网页来源占比", category: "类别", name: "名称", calls: "调用次数", success: "成功",
    failure: "失败", successRate: "成功率", promptGets: "提示词原始获取", promptEffective: "提示词有效获取",
    avgDuration: "平均响应（毫秒）", p95: "P95 响应（毫秒）", protocolInit: "协议 initialize", protocolList: "协议 tools/list",
    protocolOther: "协议其他", toolSearch: "search_effects", toolDetail: "get_effect", toolPrompt: "get_effect_prompt", total: "合计",
    searchSamples: "有结果数样本", searchUntracked: "无结果数样本的成功搜索", zeroResults: "零结果搜索", zeroResultRate: "零结果率",
    avgResults: "平均结果数", searchToDetail: "详情调用 / 成功搜索", clientVersion: "客户端版本", handshakes: "握手次数",
    yes: "是", no: "否", unknown: "未知", direct: "直接访问", history: "历史未采集", tracked: "上线后明细",
  },
  en: {
    records: "Record", time: "Time (Asia/Shanghai)", effect: "Effect", slug: "Slug", eventType: "Event type", channel: "Channel / entry",
    source: "Source", client: "Client", country: "Country or region", region: "Province or state", city: "City", stack: "Stack",
    variant: "Prompt variant", lang: "Prompt language", auth: "Signed in", device: "Device type", browser: "Browser", os: "Operating system",
    effective: "Counts as effective", dedup: "Dedupe state", reason: "Dedupe reason", raw: "Raw count", effectiveCount: "Effective count",
    repeats: "Duplicate events", favorites: "Favorites", likes: "Likes", detailPv: "Detail page views", detailUv: "Detail page visitors",
    conversion: "Effective copies per visitor", lastUsed: "Last used", growth: "7-day effective usage change", legacyWebRaw: "Legacy web raw",
    legacyWebEff: "Legacy web effective", legacyMcpRaw: "Legacy MCP raw", legacyMcpEff: "Legacy MCP effective", webRaw: "Web raw",
    webEff: "Web effective", mcpRaw: "MCP raw", mcpEff: "MCP effective", totalRaw: "Total raw", totalEff: "Total effective",
    pagePath: "Page path", pageName: "Page name", pageType: "Page type", pv: "Page views", uv: "Unique visitors", sessions: "Sessions",
    viewsPerVisitor: "Views per visitor", avgEngaged: "Avg engaged time (seconds)", bounce: "Bounce rate", entries: "Entry visits", exits: "Exit visits",
    webCopies: "Web prompt copies", pageConversion: "Web copies per visitor", lastVisit: "Last visit", scope: "Scope",
    topEffects: "Top effects", webShare: "Web source share", category: "Category", name: "Name", calls: "Calls", success: "Success",
    failure: "Failure", successRate: "Success rate", promptGets: "Prompt raw fetches", promptEffective: "Prompt effective fetches",
    avgDuration: "Avg response (ms)", p95: "P95 response (ms)", protocolInit: "Protocol initialize", protocolList: "Protocol tools/list",
    protocolOther: "Protocol other", toolSearch: "search_effects", toolDetail: "get_effect", toolPrompt: "get_effect_prompt", total: "Total",
    searchSamples: "Searches with result count", searchUntracked: "Successful searches without result count", zeroResults: "Zero-result searches", zeroResultRate: "Zero-result rate",
    avgResults: "Average results", searchToDetail: "Detail calls / successful searches", clientVersion: "Client version", handshakes: "Handshakes",
    yes: "Yes", no: "No", unknown: "Unknown", direct: "Direct", history: "Not collected before tracking", tracked: "Tracked detail",
  },
} as const;

const DEDUP: Record<string, { zh: string; en: string }> = {
  first_use: { zh: "首次使用，已计入", en: "First use, counted" },
  window_duplicate: { zh: "5 分钟内重复，未计入", en: "Repeat within 5 minutes, not counted" },
  same_day_duplicate: { zh: "当日重复，未计入（旧规则）", en: "Same-day duplicate, not counted (legacy rule)" },
  guest_to_login_carried: { zh: "游客转登录，沿用游客记录", en: "Guest to sign-in, carried from guest use" },
  missing_identity: { zh: "缺少可靠身份，仅计入原始次数", en: "No reliable identity, raw count only" },
  historical_unknown: { zh: "历史数据，无法判断", en: "Historical record, state unknown" },
};
const SURFACE: Record<string, { zh: string; en: string }> = {
  hero: { zh: "首页工作台", en: "Home workbench" },
  library_card: { zh: "动效库卡片", en: "Library card" },
  effect_desktop: { zh: "组件详情页", en: "Effect detail" },
  effect_mobile: { zh: "组件详情页移动端按钮", en: "Effect detail mobile button" },
  prompt_panel: { zh: "提示词面板", en: "Prompt panel" },
  other: { zh: "其他入口", en: "Other entry" },
};
const CLIENT: Record<string, { zh: string; en: string }> = {
  codex: { zh: "Codex", en: "Codex" }, cursor: { zh: "Cursor", en: "Cursor" }, claude: { zh: "Claude Code", en: "Claude Code" },
  other: { zh: "其他客户端", en: "Other client" }, unknown: { zh: "未识别客户端", en: "Unknown client" },
};

function pick(value: string | null | undefined, lang: Lang, map: Record<string, { zh: string; en: string }>): string {
  if (!value) return T[lang].unknown;
  return map[value]?.[lang] ?? value;
}

function fileName(type: string, range: ResolvedRange, today: string) {
  const clean = (value: string) => value.replace(/-/g, "");
  if (range.isAll) return "feelcurve-" + type + "-all-" + clean(today) + ".csv";
  return "feelcurve-" + type + "-" + clean(range.from) + "-" + clean(range.to) + ".csv";
}

function percent(value: number | null): string {
  return value === null ? "" : (value * 100).toFixed(2) + "%";
}

@Injectable()
export class ExportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usage: UsageService,
    private readonly effects: EffectsService,
    private readonly content: ContentService,
    private readonly mcp: McpService,
    private readonly admin?: AdminService,
  ) {}

  lang(query: Record<string, unknown>): Lang {
    const raw = queryString(query.locale) ?? "zh";
    if (raw !== "zh" && raw !== "en") throw new BadRequestException("INVALID_LANG");
    return raw;
  }

  /** Header language is separate from the prompt language filter and never reaches query builders. */
  private withoutLocale(query: Record<string, unknown>): Record<string, unknown> {
    const copy = { ...query };
    delete copy.locale;
    return copy;
  }

  async usageCsv(query: Record<string, unknown>) {
    const lang = this.lang(query);
    const t = T[lang];
    const filterQuery = this.withoutLocale(query);
    const where = this.usage.buildWhere(filterQuery);
    const { order } = parseSort(filterQuery, USAGE_SORTS, "occurredAt");
    const total = await this.prisma.usageEvent.count({ where });
    const headers = [t.records, t.time, t.effect, t.slug, t.eventType, t.source, t.channel, t.country, t.region, t.city, t.stack, t.variant, t.lang, t.auth, t.device, t.browser, t.os, t.effective, t.dedup, t.reason];
    const lines: string[] = [];
    let count = 0;
    for await (const row of this.usage.iterate(where, order, USAGE_EXPORT_LIMIT)) {
      const eventType = row.source === "web" ? (lang === "zh" ? "网页提示词复制" : "Web prompt copy") : lang === "zh" ? "MCP 提示词获取" : "MCP prompt fetch";
      const channel = row.source === "web" ? pick(row.surface, lang, SURFACE) : pick(row.client, lang, CLIENT);
      lines.push(csvLine([
        row.id, formatBeijing(row.occurredAt), row.slug, row.slug, eventType, row.source, channel,
        row.country ?? t.unknown, row.region ?? t.unknown, row.city ?? t.unknown, row.stack, row.variant, row.lang,
        row.authenticated ? t.yes : t.no, row.deviceType ?? t.unknown, row.browser ?? t.unknown, row.os ?? t.unknown,
        row.effective ? t.yes : t.no, pick(row.dedupReason, lang, DEDUP), row.dedupReason,
      ]));
      count += 1;
    }
    const range = resolveRange(filterQuery);
    return {
      csv: UTF8_BOM + csvLine(headers) + lines.join(""),
      filename: fileName("usage", range, formatBeijing(Date.now()).slice(0, 10)),
      truncated: total > count, count, total, range,
    };
  }

  async effectsCsv(query: Record<string, unknown>) {
    const lang = this.lang(query);
    const t = T[lang];
    const result = await this.effects.exportRows(this.withoutLocale(query));
    const headers = [t.effect, t.slug, t.detailPv, t.detailUv, t.webRaw, t.webEff, t.mcpRaw, t.mcpEff, t.totalRaw, t.totalEff, t.repeats, t.favorites, t.likes, t.conversion, t.lastUsed, t.growth, t.legacyWebRaw, t.legacyWebEff, t.legacyMcpRaw, t.legacyMcpEff];
    const lines = result.rows.map((row) => csvLine([
      row.slug, row.slug, row.detailPv, row.detailUv, row.webRaw, row.webEffective, row.mcpRaw, row.mcpEffective,
      row.totalRaw, row.totalEffective, row.repeats, row.favorites, row.likes, row.webConversion?.toFixed(2) ?? "",
      row.lastUsedAt ? formatBeijing(row.lastUsedAt) : "", row.growth, row.legacy?.webRaw ?? 0, row.legacy?.webEffective ?? 0,
      row.legacy?.mcpRaw ?? 0, row.legacy?.mcpEffective ?? 0,
    ]));
    return { csv: UTF8_BOM + csvLine(headers) + lines.join(""), filename: fileName("effects", result.range, formatBeijing(Date.now()).slice(0, 10)), truncated: false, count: lines.length, total: lines.length, range: result.range };
  }

  async pagesCsv(query: Record<string, unknown>) {
    const lang = this.lang(query);
    const t = T[lang];
    const result = await this.content.exportPageRows(this.withoutLocale(query));
    const headers = [t.pagePath, t.pageType, t.pv, t.uv, t.sessions, t.viewsPerVisitor, t.avgEngaged, t.bounce, t.entries, t.exits, t.webCopies, t.pageConversion, t.lastVisit];
    const lines = result.rows.map((row) => csvLine([
      row.path, row.pageType, row.pv, row.uv, row.sessions, row.viewsPerVisitor === null ? "" : row.viewsPerVisitor.toFixed(2),
      row.avgEngagedMs === null ? "" : (row.avgEngagedMs / 1000).toFixed(1), percent(row.bounceRate), row.entries, row.exits,
      row.webCopies === null ? "" : row.webCopies, row.conversion?.toFixed(2) ?? "", row.lastVisitAt ? formatBeijing(row.lastVisitAt) : "",
    ]));
    return { csv: UTF8_BOM + csvLine(headers) + lines.join(""), filename: fileName("pages", result.range, formatBeijing(Date.now()).slice(0, 10)), truncated: false, count: lines.length, total: lines.length, range: result.range };
  }

  async regionsCsv(query: Record<string, unknown>) {
    const lang = this.lang(query);
    const t = T[lang];
    const result = await this.content.regions(this.withoutLocale(query));
    const headers = [t.scope, t.country, t.region, t.pv, t.uv, t.raw, t.effectiveCount, t.webRaw, t.webEff, t.mcpRaw, t.mcpEff, t.webShare, t.topEffects];
    const lines: string[] = [];
    for (const row of result.countries) {
      lines.push(csvLine([lang === "zh" ? "国家或地区" : "Country or region", row.country, "", row.pv, row.uv, row.rawUsage, row.effectiveUsage, row.webRaw, row.webEffective, row.mcpRaw, row.mcpEffective, percent(row.webShare), row.topEffects.map((e) => e.slug).join(" ")]));
    }
    for (const row of result.chinaProvinces) {
      lines.push(csvLine([lang === "zh" ? "中国省份" : "China province", "CN", row.region, row.pv, row.uv, row.rawUsage, row.effectiveUsage,
        row.webRaw, row.webEffective, row.mcpRaw, row.mcpEffective, row.rawUsage ? percent(row.webRaw / row.rawUsage) : "", row.topEffects.map((e) => e.slug).join(" ")]));
    }
    return { csv: UTF8_BOM + csvLine(headers) + lines.join(""), filename: fileName("regions", result.range, formatBeijing(Date.now()).slice(0, 10)), truncated: false, count: lines.length, total: lines.length, range: result.range };
  }

  async mcpCsv(query: Record<string, unknown>) {
    const lang = this.lang(query);
    const t = T[lang];
    const report = await this.mcp.report(this.withoutLocale(query));
    const headers = [t.category, t.name, t.calls, t.success, t.failure, t.successRate, t.promptGets, t.promptEffective, t.avgDuration, t.p95, t.searchSamples, t.searchUntracked, t.zeroResults, t.zeroResultRate, t.avgResults, t.searchToDetail, t.clientVersion, t.handshakes];
    const rows: Row[] = [];
    const tail: Row = ["", "", "", "", "", "", "", ""];
    rows.push([lang === "zh" ? "汇总" : "Summary", t.total, report.calls.totalToolCalls, report.calls.successCalls, report.calls.failureCalls, percent(report.calls.successRate), report.prompts.raw, report.prompts.effective, report.latency.avgDurationMs ?? "", report.latency.p95DurationMs ?? "", ...tail]);
    rows.push([lang === "zh" ? "工具" : "Tool", t.toolSearch, report.calls.searchEffects.calls, report.calls.searchEffects.success, report.calls.searchEffects.failure, percent(report.calls.searchEffects.successRate), "", "", "", "", report.search.tracked, report.search.untracked, report.search.zeroResults, percent(report.search.zeroResultRate), report.search.avgResults ?? "", report.search.searchToDetailRate ?? "", "", ""]);
    rows.push([lang === "zh" ? "工具" : "Tool", t.toolDetail, report.calls.getEffect.calls, report.calls.getEffect.success, report.calls.getEffect.failure, percent(report.calls.getEffect.successRate), "", "", "", "", ...tail]);
    rows.push([lang === "zh" ? "工具" : "Tool", t.toolPrompt, report.calls.getEffectPrompt.calls, report.calls.getEffectPrompt.success, report.calls.getEffectPrompt.failure, percent(report.calls.getEffectPrompt.successRate), report.prompts.raw, report.prompts.effective, "", "", ...tail]);
    rows.push([lang === "zh" ? "协议" : "Protocol", t.protocolInit, report.calls.protocol.initialize, "", "", "", "", "", "", "", ...tail]);
    rows.push([lang === "zh" ? "协议" : "Protocol", t.protocolList, report.calls.protocol.toolsList, "", "", "", "", "", "", "", ...tail]);
    rows.push([lang === "zh" ? "协议" : "Protocol", t.protocolOther, report.calls.protocol.other, "", "", "", "", "", "", "", ...tail]);
    rows.push([lang === "zh" ? "页面" : "Page", "/mcp/setup", report.setupPage.pv, "", "", "", "", "", "", "", ...tail]);
    for (const client of report.clients) {
      rows.push([lang === "zh" ? "客户端" : "Client", pick(client.client, lang, CLIENT), client.calls, client.success, client.failure, percent(client.successRate), client.promptGets, client.promptEffective, "", "", ...tail]);
    }
    for (const version of report.clientVersions) {
      rows.push([lang === "zh" ? "客户端版本" : "Client version", pick(version.client, lang, CLIENT), version.calls, version.success, version.failure, percent(version.successRate), "", "", "", "", "", "", "", "", "", "", version.version, version.handshakes]);
    }
    return { csv: UTF8_BOM + csvLine(headers) + rows.map((r) => csvLine(r)).join(""), filename: fileName("mcp", report.range, formatBeijing(Date.now()).slice(0, 10)), truncated: false, count: rows.length, total: rows.length, range: report.range };
  }

  async stacksCsv(query: Record<string, unknown>) {
    const lang = this.lang(query);
    const t = T[lang];
    const { range, combos: rows } = await loadStackCombos(this.prisma, this.withoutLocale(query));
    const headers = [t.source, t.stack, t.variant, t.lang, t.raw, t.effectiveCount];
    return {
      csv: UTF8_BOM + csvLine(headers) + rows.map((row) => csvLine([row.source, row.stack, row.variant, row.lang, row.raw, row.effective])).join(""),
      filename: fileName("stacks", range, formatBeijing(Date.now()).slice(0, 10)), truncated: false, count: rows.length, total: rows.length, range,
    };
  }

  /**
   * Overview metrics use the same nullable values and completeness flags as the
   * screen. A missing value stays an empty cell; it is never written as zero.
   */
  async overviewCsv(query: Record<string, unknown>) {
    if (!this.admin) throw new BadRequestException("OVERVIEW_UNAVAILABLE");
    const lang = this.lang(query);
    const overview = await this.admin.overview(this.withoutLocale(query));
    const t = lang === "zh"
      ? {
          period: "范围", start: "开始日期", end: "结束日期", pv: "PV", uv: "UV",
          rawUsage: "使用原始", effectiveUsage: "使用有效", webRaw: "网页原始", webEffective: "网页有效",
          mcpRaw: "MCP 原始", mcpEffective: "MCP 有效", pvComplete: "PV 完整", uvComplete: "UV 完整",
          usageComplete: "使用完整", completeness: "完整性", sources: "来源", reasons: "原因代码", notes: "说明",
          current: "所选范围", today: "今天", previous: "上期",
          noPrevious: "没有可比较的上期。",
          noPreviousSource: "没有可比较的上期。",
          trueText: "是", falseText: "否",
        }
      : {
          period: "Period", start: "Start date", end: "End date", pv: "PV", uv: "UV",
          rawUsage: "Usage raw", effectiveUsage: "Usage effective", webRaw: "Web raw", webEffective: "Web effective",
          mcpRaw: "MCP raw", mcpEffective: "MCP effective", pvComplete: "PV complete", uvComplete: "UV complete",
          usageComplete: "Usage complete", completeness: "Completeness", sources: "Sources", reasons: "Reason codes", notes: "Notes",
          current: "Selected range", today: "Today", previous: "Previous period",
          noPrevious: "There is no previous period to compare.",
          noPreviousSource: "There is no previous period to compare.",
          trueText: "Yes", falseText: "No",
        };
    const headers = [
      t.period, t.start, t.end, t.pv, t.uv, t.rawUsage, t.effectiveUsage,
      t.webRaw, t.webEffective, t.mcpRaw, t.mcpEffective,
      t.pvComplete, t.uvComplete, t.usageComplete, t.completeness, t.sources, t.reasons, t.notes,
    ];
    const value = (input: number | null): string => (input === null ? "" : String(input));
    const flag = (input: boolean): string => (input ? t.trueText : t.falseText);
    const sourcesText = (sources: Record<string, string>): string =>
      Object.entries(sources).map(([key, source]) => `${key}=${source}`).join("; ");
    const row = (
      period: string,
      start: string,
      end: string,
      metrics: {
        pv: number | null; uv: number | null; rawUsage: number | null; effectiveUsage: number | null;
        webRaw: number | null; webEffective: number | null; mcpRaw: number | null; mcpEffective: number | null;
        pvComplete: boolean; uvComplete: boolean; usageComplete: boolean;
        completeness: string; sources: Record<string, string>; reasons: string[]; messages: { zh: string; en: string };
      },
    ) => csvLine([
      period, start, end,
      value(metrics.pv), value(metrics.uv), value(metrics.rawUsage), value(metrics.effectiveUsage),
      value(metrics.webRaw), value(metrics.webEffective), value(metrics.mcpRaw), value(metrics.mcpEffective),
      flag(metrics.pvComplete), flag(metrics.uvComplete), flag(metrics.usageComplete),
      metrics.completeness, sourcesText(metrics.sources), metrics.reasons.join(" "), metrics.messages[lang],
    ]);
    const lines: string[] = [];
    lines.push(row(t.current, overview.range.from, overview.range.to, overview.metrics));
    lines.push(row(t.today, overview.today.day, overview.today.day, overview.today));
    if (overview.previous) {
      const previous = overview.previous as typeof overview.today;
      const prevStart = overview.range.prevFromDay === null ? "" : dayString(overview.range.prevFromDay);
      const prevEnd = overview.range.prevToDay === null ? "" : dayString(overview.range.prevToDay);
      lines.push(row(t.previous, prevStart, prevEnd, previous));
    } else {
      lines.push(csvLine([
        t.previous, "", "", "", "", "", "", "", "", "", "",
        t.falseText, t.falseText, t.falseText, "unavailable",
        "pv=none; uv=none; usage=none; web=none; mcp=none", "comparison_unavailable", t.noPrevious,
      ]));
    }
    return {
      csv: UTF8_BOM + csvLine(headers) + lines.join(""),
      filename: fileName("overview", overview.range, formatBeijing(Date.now()).slice(0, 10)),
      truncated: false,
      count: lines.length,
      total: lines.length,
      range: overview.range,
    };
  }
}
