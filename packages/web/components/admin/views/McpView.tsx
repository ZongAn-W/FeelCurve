"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import {useAdminEffects} from "../useAdminEffects";
import { effectReportHref } from "@/lib/admin-effect-search";
import { toQueryString } from "@/lib/admin-api";
import { fmtDate, fmtDateTime, fmtDuration, fmtNum, fmtRatio } from "@/lib/admin-format";
import { CLIENT_LABELS, ERROR_LABELS, L, LANG_LABELS, STACK_LABELS, TOOL_LABELS, VARIANT_LABELS, countryDisplay, labelFor } from "@/lib/admin-i18n";
import type { McpResponse, ToolStats } from "@/lib/admin-types";
import { BarList, LineChart, SplitChart } from "../Charts";
import { useAdminQuery, useCsvExport, useRangeFilter } from "../hooks";
import { AdminErrorState, Badge, Card, EmptyState, ExportMessage, KpiCard, LoadingGrid, Note, PageHeader, Pagination } from "../ui";

type CallPage = { rows: McpResponse["recent"]; page: number; pageSize: number; total: number; totalPages: number };
const PAGE_SIZE = 30;

function callFilter(value: string | null, labels: Record<string, unknown>) {
  return value && Object.hasOwn(labels, value) ? value : "";
}

export function McpView() {
  const { locale } = useLocale();
  const {adminEffectName}=useAdminEffects();
  const filter = useRangeFilter();
  const router = useRouter();
  const { data, loading, error, reload } = useAdminQuery<McpResponse>("mcp", filter.params);
  const csv = useCsvExport("mcp");
  const [versionPage, setVersionPage] = useState(1);
  const versionPages = Math.max(1, Math.ceil((data?.clientVersions.length ?? 0) / PAGE_SIZE));
  const versionIndex = Math.min(versionPage, versionPages);
  const tool = callFilter(filter.searchParams.get("tool"), TOOL_LABELS);
  const client = callFilter(filter.searchParams.get("client"), CLIENT_LABELS);
  const success = callFilter(filter.searchParams.get("success"), { true: true, false: true });
  const errorCategory = success === "true" ? "" : callFilter(filter.searchParams.get("errorCategory"), ERROR_LABELS);
  const rawPage = Number(filter.searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 100000 ? rawPage : 1;
  const hasFilters = Boolean(tool || client || success || errorCategory);
  const callParams = { ...filter.params, tool, client, success, errorCategory, page };
  // The summary already contains the latest 30 calls. Request the list only
  // for filtered results or later pages, keeping the rest of the report visible.
  const requestCalls = hasFilters || page > 1;
  const callQuery = useAdminQuery<CallPage>(requestCalls ? "mcp/calls" : null, callParams);
  const callPage = requestCalls ? callQuery.data : data ? {
    rows: data.recent, page: 1, pageSize: PAGE_SIZE, total: data.calls.totalIncludingProtocol,
    totalPages: Math.ceil(data.calls.totalIncludingProtocol / PAGE_SIZE),
  } : null;
  const callStart = data?.trackingStartAt ? fmtDate(data.trackingStartAt) : null;
  const promptStart = data?.usageTrackingStartAt ? fmtDate(data.usageTrackingStartAt) : null;

  function setCallFilters(patch: Partial<typeof callParams>) {
    const query = toQueryString({ ...callParams, page: undefined, ...patch });
    router.replace("/admin/mcp?" + query + "#mcp-calls", { scroll: false });
  }

  function exportCsv() {
    void csv.run(
      { ...filter.params, locale },
      (result) => L(locale, "已导出 " + result.count + " 行 MCP 统计数据。", "Exported " + result.count + " MCP rows."),
      L(locale, "导出失败", "Export failed"),
    );
  }

  const calls = data?.calls;
  const toolRows: { key: string; label: string; stats: ToolStats }[] = calls ? [
    { key: "search_effects", label: labelFor(TOOL_LABELS, "search_effects", locale), stats: calls.searchEffects },
    { key: "get_effect", label: labelFor(TOOL_LABELS, "get_effect", locale), stats: calls.getEffect },
    { key: "get_effect_prompt", label: labelFor(TOOL_LABELS, "get_effect_prompt", locale), stats: calls.getEffectPrompt },
  ] : [];
  const toolLink = (tool: string) => "/admin/mcp?" + toQueryString({ ...filter.params, tool }) + "#mcp-calls";

  return (
    <>
      <PageHeader
        title={L(locale, "MCP 分析", "MCP analytics")}
        description={L(locale, "MCP 工具调用、提示词获取、响应耗时与客户端分布。只记录经过筛选的业务元数据，不保存请求正文、搜索词或客户端完整标识。", "MCP tool calls, prompt fetches, latency, and client distribution. Only filtered business metadata is kept; request bodies, search queries, and full client identifiers are never stored.")}
      >
        <button type="button" className="fc-btn" onClick={exportCsv} disabled={csv.exporting}>
          {csv.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出汇总 CSV", "Export summary CSV")}
        </button>
      </PageHeader>
      <ExportMessage message={csv.message} />
      <div className="fc-content">
        {loading && !data ? <LoadingGrid cards={4} rows={4} locale={locale} /> : error && !data ? (
          <AdminErrorState error={error} onRetry={reload} locale={locale} />
        ) : data && calls ? (
          <>
            {data.range.isAll ? (
              <Note>{L(locale,
                "提示词获取及其客户端、组件和技术栈分布包含历史累计。调用、重复次数、地区和每日趋势只统计保留的明细。",
                "Prompt fetch totals and breakdowns by client, effect, and stack include historical counts. Calls, repeats, regions, and daily trends use retained records only.",
              )}</Note>
            ) : null}
            <div className={"fc-grid-kpi" + (loading ? " fc-refreshing" : "")}>
              <KpiCard label={L(locale, "MCP 工具调用次数", "MCP tool calls")} value={fmtNum(calls.totalToolCalls)} hint={L(locale, "成功 " + fmtNum(calls.successCalls) + " · 失败 " + fmtNum(calls.failureCalls), "Success " + fmtNum(calls.successCalls) + " · failed " + fmtNum(calls.failureCalls))} locale={locale} title={L(locale, "仅统计 search_effects、get_effect、get_effect_prompt 三类工具调用，不含协议初始化与 tools/list。", "Counts only search_effects, get_effect, and get_effect_prompt tool calls, excluding protocol initialize and tools/list.")} />
              <KpiCard label={L(locale, "调用成功率", "Tool call success rate")} value={fmtRatio(calls.successRate)} hint={L(locale, "成功调用 / 工具调用", "Successful / total tool calls")} locale={locale} />
              <KpiCard label={L(locale, "提示词获取（原始）", "Prompt fetches (raw)")} value={fmtNum(data.prompts.raw)} hint={L(locale, "明细中重复 " + fmtNum(data.prompts.repeats) + " 次", fmtNum(data.prompts.repeats) + " repeats in retained records")} locale={locale} />
              <KpiCard label={L(locale, "提示词有效获取", "Effective prompt fetches")} value={fmtNum(data.prompts.effective)} hint={L(locale, "按出口 IP、客户端类别和组件进行 5 分钟去重", "Deduplicated by exit IP, client category, and effect within 5-minute windows")} locale={locale} />
              <KpiCard label={L(locale, "平均响应时间", "Average response time")} value={data.latency.avgDurationMs === null ? "–" : fmtDuration(data.latency.avgDurationMs, locale)} hint={L(locale, "样本 " + fmtNum(data.latency.samples) + " 次工具调用", "From " + fmtNum(data.latency.samples) + " tool calls")} locale={locale} />
              <KpiCard label={L(locale, "P95 响应时间", "P95 response time")} value={data.latency.p95DurationMs === null ? "–" : fmtDuration(data.latency.p95DurationMs, locale)} hint={L(locale, "包含有耗时记录的成功和失败调用", "Successful and failed tool calls with recorded durations")} locale={locale} />
            </div>
            <Card
              title={L(locale, "搜索结果与详情调用", "Search results and detail calls")}
              subtitle={L(locale, "环形图仅统计已上报结果数的成功搜索。详情调用包含直接查询和失败请求，无法逐次关联到搜索。", "The chart covers successful searches with a reported result count. Detail calls include direct lookups and failed requests and cannot be linked to individual searches.")}
            >
              <div className="fc-search-results">
                <SplitChart
                  items={[
                    { label: L(locale, "有结果的搜索", "With results"), value: data.search.withResults, color: "var(--ad-teal)" },
                    { label: L(locale, "零结果搜索", "No results"), value: data.search.zeroResults, color: "var(--ad-amber)" },
                  ]}
                  totalLabel={L(locale, "搜索样本", "Tracked")}
                  emptyLabel={L(locale, "暂无结果数样本", "No result counts reported")}
                />
                <div className="fc-info-grid">
                <div className="fc-info-cell">
                  <div className="label">{L(locale, "成功搜索", "Successful searches")}</div>
                  <div className="value">{fmtNum(data.search.successCalls)}</div>
                </div>
                <div className="fc-info-cell">
                  <div className="label">{L(locale, "结果数样本", "Result-count samples")}</div>
                  <div className="value">{fmtNum(data.search.tracked)}</div>
                  <div className="fc-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{L(locale, "未带结果数 " + fmtNum(data.search.untracked) + " 次", "No result count reported for " + fmtNum(data.search.untracked) + " calls")}</div>
                </div>
                <div className="fc-info-cell">
                  <div className="label">{L(locale, "平均结果数", "Average results")}</div>
                  <div className="value">{fmtNum(data.search.avgResults)}</div>
                  <div className="fc-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{data.search.maxResults === null ? L(locale, "暂无样本", "No samples yet") : L(locale, "单次最多 " + fmtNum(data.search.maxResults) + " 条", "Max " + fmtNum(data.search.maxResults) + " in one search")}</div>
                </div>
                <div className="fc-info-cell">
                  <div className="label">{L(locale, "详情调用与成功搜索次数比", "Detail calls per successful search")}</div>
                  <div className="value">{data.search.searchToDetailRate === null ? "–" : fmtNum(data.search.searchToDetailRate) + "×"}</div>
                  <div className="fc-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{L(locale, "详情调用 " + fmtNum(data.search.detailCalls) + " 次 / 成功搜索 " + fmtNum(data.search.successCalls) + " 次", fmtNum(data.search.detailCalls) + " detail calls / " + fmtNum(data.search.successCalls) + " successful searches")}</div>
                </div>
                </div>
              </div>
            </Card>
            <Card title={L(locale, "工具调用汇总", "Tool call breakdown")} subtitle={L(locale, "点击调用次数查看对应工具的调用记录。只有 get_effect_prompt 成功后才计入组件使用次数。", "Select a call count to view records for that tool. Only successful get_effect_prompt calls count toward effect usage.")}>
              <div className="fc-table-wrap">
                <table className="fc-table">
                  <thead><tr>
                    <th scope="col">{L(locale, "工具 / 协议", "Tool or protocol")}</th>
                    <th scope="col" className="fc-num">{L(locale, "调用", "Calls")}</th>
                    <th scope="col" className="fc-num">{L(locale, "成功", "Success")}</th>
                    <th scope="col" className="fc-num">{L(locale, "失败", "Failed")}</th>
                    <th scope="col" className="fc-num">{L(locale, "成功率", "Success rate")}</th>
                    <th scope="col">{L(locale, "说明", "Note")}</th>
                  </tr></thead>
                  <tbody>
                    {toolRows.map((row) => (
                      <tr key={row.key}>
                        <td className="fc-cell-main"><code>{row.label}</code></td>
                        <td className="fc-num"><Link className="fc-linkbtn" href={toolLink(row.key)} aria-label={L(locale, "查看 " + row.label + " 的调用记录", "View calls to " + row.label)}>{fmtNum(row.stats.calls)}</Link></td>
                        <td className="fc-num">{fmtNum(row.stats.success)}</td>
                        <td className="fc-num">{fmtNum(row.stats.failure)}</td>
                        <td className="fc-num">{fmtRatio(row.stats.successRate)}</td>
                        <td className="fc-muted">{row.key === "search_effects" ? L(locale, "不增加组件使用次数，不保存搜索词，只记录结果数量", "No effect usage; search terms are not stored and only the result count is recorded") : row.key === "get_effect" ? L(locale, "不增加组件使用次数", "No effect usage") : L(locale, "成功才增加原始获取，按规则计入有效获取", "Raw fetch counted on success; effective follows the 5-minute dedupe rule")}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="fc-cell-main">{L(locale, "协议初始化 initialize", "Protocol initialize")}</td>
                      <td className="fc-num">{fmtNum(calls.protocol.initialize)}</td><td className="fc-num">–</td><td className="fc-num">–</td><td className="fc-num">–</td>
                      <td className="fc-muted">{L(locale, "单独统计，不增加组件使用次数", "Tracked separately; no effect usage")}</td>
                    </tr>
                    <tr>
                      <td className="fc-cell-main">{L(locale, "协议工具列表 tools/list", "Protocol tools/list")}</td>
                      <td className="fc-num">{fmtNum(calls.protocol.toolsList)}</td><td className="fc-num">–</td><td className="fc-num">–</td><td className="fc-num">–</td>
                      <td className="fc-muted">{L(locale, "单独统计，不增加组件使用次数", "Tracked separately; no effect usage")}</td>
                    </tr>
                    <tr>
                      <td className="fc-cell-main">{L(locale, "其他协议消息", "Other protocol messages")}</td>
                      <td className="fc-num">{fmtNum(calls.protocol.other)}</td><td className="fc-num">–</td><td className="fc-num">–</td><td className="fc-num">–</td>
                      <td className="fc-muted">{L(locale, "合计协议调用 " + fmtNum(calls.protocol.total) + "，包含在总计 " + fmtNum(calls.totalIncludingProtocol) + " 中", fmtNum(calls.protocol.total) + " protocol calls out of " + fmtNum(calls.totalIncludingProtocol) + " calls in this range")}</td>
                    </tr>
                    <tr>
                      <td className="fc-cell-main">{L(locale, "MCP 接入页 /mcp/setup", "MCP setup page /mcp/setup")}</td>
                      <td className="fc-num">{fmtNum(data.setupPage.pv)}</td><td className="fc-num">UV {fmtNum(data.setupPage.uv)}</td><td className="fc-num">–</td><td className="fc-num">–</td>
                      <td className="fc-muted">{L(locale, "页面访问，单独于 MCP 工具调用", "Page views, separate from MCP tool calls")}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
            <Card title={L(locale, "调用与获取趋势", "Call and fetch trends")} subtitle={L(locale, "每日趋势从各自最早保留的调用或获取记录开始。缺少明细的日期留空。", "Each series starts with its earliest retained call or fetch. Days before that are left blank.")}>
              <LineChart
                labels={data.series.map((item) => item.day)}
                statuses={data.series.map(({ day }) => (callStart && day >= callStart) || (promptStart && day >= promptStart) ? "collected" : "uncollected")}
                series={[
                  { key: "toolCalls", label: L(locale, "工具调用", "Tool calls"), color: "var(--ad-blue)", values: data.series.map((item) => callStart && item.day >= callStart ? item.toolCalls : null) },
                  { key: "promptRaw", label: L(locale, "提示词原始获取", "Raw prompt fetches"), color: "var(--ad-purple)", values: data.series.map((item) => promptStart && item.day >= promptStart ? item.promptRaw : null) },
                  { key: "promptEffective", label: L(locale, "提示词有效获取", "Effective prompt fetches"), color: "var(--ad-amber)", values: data.series.map((item) => promptStart && item.day >= promptStart ? item.promptEffective : null) },
                  { key: "zeroResultSearches", label: L(locale, "搜索零结果", "Zero-result searches"), color: "var(--ad-red)", values: data.series.map((item) => item.searchTracked > 0 ? item.zeroResultSearches : null) },
                ]}
                emptyLabel={L(locale, "所选时间范围暂无 MCP 调用记录", "No MCP call records in this range")}
                uncollectedLabel={L(locale, "未采集", "Not collected")}
                ariaLabel={L(locale, "MCP 调用趋势", "MCP call trend")}
              />
            </Card>
            <Card title={L(locale, "MCP 客户端分析", "MCP clients")} subtitle={L(locale, "客户端类别来自客户端主动声明或 User-Agent 的粗分类，属于近似识别而非已验证身份。", "Client categories come from client declarations or coarse User-Agent matching. They are estimates, not verified identities.")}>
              {data.clients.length === 0 ? <EmptyState>{L(locale, "尚未采集到 MCP 客户端调用", "No MCP client calls collected yet")}</EmptyState> : (
                <div className="fc-table-wrap">
                  <table className="fc-table">
                    <thead><tr>
                      <th scope="col">{L(locale, "客户端", "Client")}</th>
                      <th scope="col" className="fc-num">{L(locale, "调用次数", "Calls")}</th>
                      <th scope="col" className="fc-num">{L(locale, "成功", "Success")}</th>
                      <th scope="col" className="fc-num">{L(locale, "失败", "Failed")}</th>
                      <th scope="col" className="fc-num">{L(locale, "成功率", "Success rate")}</th>
                      <th scope="col" className="fc-num">{L(locale, "获取次数", "Prompt gets")}</th>
                      <th scope="col" className="fc-num">{L(locale, "去重次数", "Effective gets")}</th>
                    </tr></thead>
                    <tbody>
                      {data.clients.map((row) => (
                        <tr key={row.client}>
                          <td className="fc-cell-main">{labelFor(CLIENT_LABELS, row.client, locale)}</td>
                          <td className="fc-num">{fmtNum(row.calls)}</td>
                          <td className="fc-num">{fmtNum(row.success)}</td>
                          <td className="fc-num">{fmtNum(row.failure)}</td>
                          <td className="fc-num">{fmtRatio(row.successRate)}</td>
                          <td className="fc-num">{fmtNum(row.promptGets)}</td>
                          <td className="fc-num">{fmtNum(row.promptEffective)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
            <Card title={L(locale, "客户端版本分布", "Client versions")} subtitle={L(locale, "版本来自客户端在初始化握手或请求元数据中上报的 clientInfo，只保留格式合法的短字符串。旧版客户端只在握手时上报版本，握手次数与工具调用分开统计。", "Versions come from clientInfo in initialization or request metadata and are kept only when they match a short valid format. Older clients report a version only during the handshake, so handshakes and tool calls are counted separately.")}>
              {data.clientVersions.length === 0 ? <EmptyState>{L(locale, "区间内没有上报版本的客户端请求。", "No client requests with a reported version in this range.")}</EmptyState> : (
                <div className="fc-table-wrap">
                  <table className="fc-table">
                    <thead><tr>
                      <th scope="col">{L(locale, "客户端", "Client")}</th>
                      <th scope="col">{L(locale, "版本", "Version")}</th>
                      <th scope="col" className="fc-num">{L(locale, "握手次数", "Handshakes")}</th>
                      <th scope="col" className="fc-num">{L(locale, "工具调用", "Tool calls")}</th>
                      <th scope="col" className="fc-num">{L(locale, "成功", "Success")}</th>
                      <th scope="col" className="fc-num">{L(locale, "失败", "Failed")}</th>
                      <th scope="col" className="fc-num">{L(locale, "成功率", "Success rate")}</th>
                    </tr></thead>
                    <tbody>
                      {data.clientVersions.slice((versionIndex - 1) * PAGE_SIZE, versionIndex * PAGE_SIZE).map((row) => (
                        <tr key={row.client + "|" + row.version}>
                          <td className="fc-cell-main">{labelFor(CLIENT_LABELS, row.client, locale)}</td>
                          <td><code>{row.version}</code></td>
                          <td className="fc-num">{fmtNum(row.handshakes)}</td>
                          <td className="fc-num">{fmtNum(row.calls)}</td>
                          <td className="fc-num">{fmtNum(row.success)}</td>
                          <td className="fc-num">{fmtNum(row.failure)}</td>
                          <td className="fc-num">{fmtRatio(row.successRate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {versionPages > 1 ? (
                <Pagination page={versionIndex} pageSize={PAGE_SIZE} total={data.clientVersions.length} totalPages={versionPages} onChange={setVersionPage} locale={locale} />
              ) : null}
            </Card>
            <div className="fc-two-col">
              <Card title={L(locale, "最常使用的组件", "Top effects")}>
                <BarList ranked items={data.topEffects.map((item) => ({ key: item.slug, label: adminEffectName(item.slug, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective), href: effectReportHref(filter.href("/admin/effects/" + item.slug), "mcp") }))} emptyLabel={L(locale, "暂无数据", "No data")} />
              </Card>
              <Card title={L(locale, "技术栈偏好", "Stack preferences")}>
                <BarList items={data.stacks.map((item) => ({ key: item.key, label: labelFor(STACK_LABELS, item.key, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无数据", "No data")} color="var(--ad-purple)" />
              </Card>
              <Card title={L(locale, "提示词版本", "Prompt versions")}>
                <BarList items={data.variants.map((item) => ({ key: item.key, label: labelFor(VARIANT_LABELS, item.key, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无数据", "No data")} color="var(--ad-green)" />
              </Card>
              <Card title={L(locale, "提示词语言", "Prompt languages")}>
                <BarList items={data.langs.map((item) => ({ key: item.key, label: labelFor(LANG_LABELS, item.key, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无数据", "No data")} color="var(--ad-amber)" />
              </Card>
              <Card title={L(locale, "使用地区分布", "Usage regions")}>
                <BarList items={data.regions.slice(0, 10).map((item) => ({ key: (item.country ?? "unknown") + "|" + (item.region ?? ""), label: countryDisplay(item.country, locale) + (item.region ? " · " + item.region : ""), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无数据", "No data")} />
              </Card>
            </div>
            <Card id="mcp-calls" title={L(locale, "MCP 调用记录", "MCP call records")}
              subtitle={L(locale, "下方筛选仅影响调用记录。汇总和导出仍按顶部日期范围统计。", "These filters apply to call records only. Summaries and CSV exports use the selected date range.")}
              action={<Link className="fc-btn fc-btn-sm" href={"/admin/usage?" + toQueryString({ ...filter.params, source: "mcp" })}>{L(locale, "提示词获取记录", "Prompt fetches")}</Link>}
            >
              <div className="fc-filters">
                <label className="fc-field">
                  <span>{L(locale, "工具 / 协议", "Tool or protocol")}</span>
                  <select className="fc-select" value={tool} onChange={(event) => setCallFilters({ tool: event.target.value })}>
                    <option value="">{L(locale, "全部", "All")}</option>
                    {Object.keys(TOOL_LABELS).map((key) => <option key={key} value={key}>{labelFor(TOOL_LABELS, key, locale)}</option>)}
                  </select>
                </label>
                <label className="fc-field">
                  <span>{L(locale, "客户端", "Client")}</span>
                  <select className="fc-select" value={client} onChange={(event) => setCallFilters({ client: event.target.value })}>
                    <option value="">{L(locale, "全部", "All")}</option>
                    {Object.keys(CLIENT_LABELS).map((key) => <option key={key} value={key}>{labelFor(CLIENT_LABELS, key, locale)}</option>)}
                  </select>
                </label>
                <label className="fc-field">
                  <span>{L(locale, "结果", "Result")}</span>
                  <select className="fc-select" value={success} onChange={(event) => setCallFilters({ success: event.target.value, errorCategory: "" })}>
                    <option value="">{L(locale, "全部", "All")}</option>
                    <option value="true">{L(locale, "成功", "Successful")}</option>
                    <option value="false">{L(locale, "失败", "Failed")}</option>
                  </select>
                </label>
                <label className="fc-field">
                  <span>{L(locale, "错误类别", "Error category")}</span>
                  <select className="fc-select" value={errorCategory} onChange={(event) => setCallFilters({ errorCategory: event.target.value, success: event.target.value ? "false" : success })}>
                    <option value="">{L(locale, "全部", "All")}</option>
                    {Object.keys(ERROR_LABELS).map((key) => <option key={key} value={key}>{labelFor(ERROR_LABELS, key, locale)}</option>)}
                  </select>
                </label>
                <button type="button" className="fc-btn" disabled={!hasFilters && page === 1} onClick={() => setCallFilters({ tool: "", client: "", success: "", errorCategory: "" })}>{L(locale, "清空筛选", "Clear filters")}</button>
              </div>
              {requestCalls && callQuery.error ? (
                <AdminErrorState error={callQuery.error} onRetry={callQuery.reload} locale={locale} />
              ) : !callPage ? (
                <LoadingGrid cards={0} rows={2} locale={locale} />
              ) : callPage.rows.length === 0 ? <EmptyState>{L(locale, "没有符合条件的 MCP 调用记录", "No matching MCP calls")}</EmptyState> : (
                <div className="fc-table-wrap fc-mt">
                  <table className="fc-table fc-mini-table">
                    <thead><tr>
                      <th scope="col">{L(locale, "时间（北京时间）", "Time (Asia/Shanghai)")}</th>
                      <th scope="col">{L(locale, "类型", "Type")}</th>
                      <th scope="col">{L(locale, "工具 / 协议", "Tool or protocol")}</th>
                      <th scope="col">{L(locale, "客户端", "Client")}</th>
                      <th scope="col">{L(locale, "组件", "Effect")}</th>
                      <th scope="col" className="fc-num">{L(locale, "搜索结果数", "Search results")}</th>
                      <th scope="col">{L(locale, "结果", "Result")}</th>
                      <th scope="col" className="fc-num">{L(locale, "耗时", "Duration")}</th>
                    </tr></thead>
                    <tbody>
                      {callPage.rows.map((row) => (
                        <tr key={row.id}>
                          <td>{fmtDateTime(row.occurredAt)}</td>
                          <td>{row.tool.startsWith("protocol:") ? L(locale, "协议", "Protocol") : L(locale, "工具", "Tool")}</td>
                          <td><code>{row.tool}</code></td>
                          <td>{labelFor(CLIENT_LABELS, row.client, locale)}{row.clientVersion ? <div className="fc-sub">v{row.clientVersion}</div> : null}</td>
                          <td>{row.slug ? <Link className="fc-link" href={effectReportHref(filter.href("/admin/effects/" + row.slug), "mcp")}>{adminEffectName(row.slug, locale)}</Link> : "–"}</td>
                          <td className="fc-num">{row.tool === "search_effects" && row.success ? (row.resultCount === null ? L(locale, "未上报", "Not reported") : fmtNum(row.resultCount)) : "–"}</td>
                          <td>{row.success ? <Badge tone="success">{L(locale, "成功", "Success")}</Badge> : <Badge tone="danger" title={row.errorCategory ?? undefined}>{L(locale, "失败", "Failed")}{row.errorCategory ? " · " + labelFor(ERROR_LABELS, row.errorCategory, locale) : ""}</Badge>}</td>
                          <td className="fc-num">{row.durationMs === null ? "–" : fmtDuration(row.durationMs, locale)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {callPage && callPage.totalPages > 1 ? (
                <Pagination page={callPage.page} pageSize={callPage.pageSize} total={callPage.total} totalPages={callPage.totalPages} onChange={(next) => setCallFilters({ page: next })} locale={locale} />
              ) : null}
            </Card>
            <Note>{L(locale, "最早保留的 MCP 调用 ", "Earliest retained MCP call ")}{fmtDateTime(data.trackingStartAt)} · {L(locale, "提示词获取明细", "Prompt fetch records")} {fmtDateTime(data.usageTrackingStartAt)} · {L(locale, "更新于", "Updated")} {fmtDateTime(data.updatedAt)}</Note>
          </>
        ) : null}
      </div>
    </>
  );
}
