"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import { adminEffectName } from "@/lib/admin-effects";
import { fmtDateTime, fmtDuration, fmtNum, fmtRatio } from "@/lib/admin-format";
import { CLIENT_LABELS, ERROR_LABELS, L, LANG_LABELS, STACK_LABELS, TOOL_LABELS, VARIANT_LABELS, countryDisplay, labelFor } from "@/lib/admin-i18n";
import type { McpResponse, ToolStats } from "@/lib/admin-types";
import { BarList, LineChart } from "../Charts";
import { useAdminQuery, useCsvExport, useRangeFilter } from "../hooks";
import { AdminErrorState, Badge, Card, EmptyState, ExportMessage, KpiCard, LoadingGrid, Note, PageHeader } from "../ui";

function toolSuccess(stats: ToolStats): string {
  return fmtRatio(stats.successRate);
}

export function McpView() {
  const { locale } = useLocale();
  const filter = useRangeFilter();
  const { data, loading, error, reload } = useAdminQuery<McpResponse>("mcp", filter.params);
  const csv = useCsvExport("mcp");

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
  const toolLink = (tool: string) => {
    const params = new URLSearchParams();
    if (filter.range === "custom") { params.set("range", "custom"); params.set("from", filter.from); params.set("to", filter.to); }
    else params.set("range", filter.range);
    params.set("source", "mcp");
    return "/admin/usage?" + params.toString();
  };

  return (
    <>
      <PageHeader
        title={L(locale, "MCP 分析", "MCP analytics")}
        description={L(locale, "MCP 工具调用、提示词获取、响应耗时与客户端分布。只记录经过筛选的业务元数据，不保存请求正文、搜索词或客户端完整标识。", "MCP tool calls, prompt fetches, latency, and client distribution. Only filtered business metadata is kept; request bodies, search queries, and full client identifiers are never stored.")}
      >
        <button type="button" className="fc-btn" onClick={exportCsv} disabled={csv.exporting}>
          {csv.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出 CSV", "Export CSV")}
        </button>
      </PageHeader>
      <ExportMessage message={csv.message} />
      <div className="fc-content">
        {loading && !data ? <LoadingGrid cards={4} rows={4} locale={locale} /> : error && !data ? (
          <AdminErrorState error={error} onRetry={reload} locale={locale} />
        ) : data && calls ? (
          <>
            <div className={"fc-grid-kpi" + (loading ? " fc-refreshing" : "")}>
              <KpiCard label={L(locale, "MCP 工具调用次数", "MCP tool calls")} value={fmtNum(calls.totalToolCalls)} hint={L(locale, "成功 " + fmtNum(calls.successCalls) + " · 失败 " + fmtNum(calls.failureCalls), "Success " + fmtNum(calls.successCalls) + " · failed " + fmtNum(calls.failureCalls))} locale={locale} title={L(locale, "仅统计 search_effects、get_effect、get_effect_prompt 三类工具调用，不含协议初始化与 tools/list。", "Counts only search_effects, get_effect, and get_effect_prompt tool calls, excluding protocol initialize and tools/list.")} />
              <KpiCard label={L(locale, "调用成功率", "Tool call success rate")} value={fmtRatio(calls.successRate)} hint={L(locale, "成功调用 / 工具调用", "Successful / total tool calls")} locale={locale} />
              <KpiCard label={L(locale, "提示词获取（原始）", "Prompt fetches (raw)")} value={fmtNum(data.prompts.raw)} hint={L(locale, "有效 " + fmtNum(data.prompts.effective) + " · 重复 " + fmtNum(data.prompts.repeats), "Effective " + fmtNum(data.prompts.effective) + " · repeats " + fmtNum(data.prompts.repeats))} locale={locale} />
              <KpiCard label={L(locale, "提示词有效获取", "Effective prompt fetches")} value={fmtNum(data.prompts.effective)} hint={L(locale, "按出口 IP、客户端类别和组件进行 5 分钟去重", "Deduplicated by exit IP, client category, and effect within 5-minute windows")} locale={locale} />
              <KpiCard label={L(locale, "平均响应时间", "Average response time")} value={data.latency.avgDurationMs === null ? "–" : fmtDuration(data.latency.avgDurationMs, locale)} hint={L(locale, "样本 " + fmtNum(data.latency.samples) + " 次工具调用", "From " + fmtNum(data.latency.samples) + " tool calls")} locale={locale} />
              <KpiCard label={L(locale, "P95 响应时间", "P95 response time")} value={data.latency.p95DurationMs === null ? "–" : fmtDuration(data.latency.p95DurationMs, locale)} hint={L(locale, "仅成功调用样本", "Successful tool calls only")} locale={locale} />
            </div>
            <Card title={L(locale, "工具调用明细", "Tool call breakdown")} subtitle={L(locale, "search_effects 只增加搜索统计，get_effect 只增加详情统计，get_effect_prompt 成功后才计入组件使用次数。", "search_effects only counts searches, get_effect only counts detail views, and get_effect_prompt counts toward effect usage only after it succeeds.")}>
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
                        <td className="fc-cell-main"><code>{row.key}</code> <span className="fc-muted">{row.label}</span></td>
                        <td className="fc-num"><Link className="fc-linkbtn" href={toolLink(row.key)}>{fmtNum(row.stats.calls)}</Link></td>
                        <td className="fc-num">{fmtNum(row.stats.success)}</td>
                        <td className="fc-num">{fmtNum(row.stats.failure)}</td>
                        <td className="fc-num">{toolSuccess(row.stats)}</td>
                        <td className="fc-muted">{row.key === "search_effects" ? L(locale, "不增加组件使用次数，不保存搜索词", "No effect usage; search terms are not stored") : row.key === "get_effect" ? L(locale, "不增加组件使用次数", "No effect usage") : L(locale, "成功才增加原始获取，按规则计入有效获取", "Raw fetch counted on success; effective follows the 5-minute dedupe rule")}</td>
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
                      <td className="fc-muted">{L(locale, "合计协议调用 " + fmtNum(calls.protocol.total) + "，包含在总计 " + fmtNum(calls.totalIncludingProtocol) + " 中", "Protocol total " + fmtNum(calls.protocol.total) + " within all-time total " + fmtNum(calls.totalIncludingProtocol))}</td>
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
            <Card title={L(locale, "调用与获取趋势", "Call and fetch trends")} subtitle={L(locale, "按天统计；页面访问明细上线前的时间段显示为未采集", "Daily buckets; periods before detail collection are marked as not collected")}>
              <LineChart
                labels={data.series.map((item) => item.day)}
                series={[
                  { key: "toolCalls", label: L(locale, "工具调用", "Tool calls"), color: "var(--ad-blue)", values: data.series.map((item) => item.toolCalls) },
                  { key: "promptRaw", label: L(locale, "提示词原始获取", "Raw prompt fetches"), color: "var(--ad-purple)", values: data.series.map((item) => item.promptRaw) },
                  { key: "promptEffective", label: L(locale, "提示词有效获取", "Effective prompt fetches"), color: "var(--ad-amber)", values: data.series.map((item) => item.promptEffective) },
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
            <div className="fc-two-col">
              <Card title={L(locale, "最常使用的组件", "Top effects")}>
                <BarList ranked items={data.topEffects.map((item) => ({ key: item.slug, label: adminEffectName(item.slug, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective), href: "/admin/effects/" + item.slug }))} emptyLabel={L(locale, "暂无数据", "No data")} />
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
            <Card title={L(locale, "最近 MCP 调用", "Recent MCP calls")} subtitle={L(locale, "只显示工具调用与协议名称，不包含请求正文。", "Shows only tool and protocol names, never request bodies.")}>
              {data.recent.length === 0 ? <EmptyState>{L(locale, "暂无 MCP 调用记录", "No MCP call records yet")}</EmptyState> : (
                <div className="fc-table-wrap">
                  <table className="fc-table fc-mini-table">
                    <thead><tr>
                      <th scope="col">{L(locale, "时间（北京时间）", "Time (Asia/Shanghai)")}</th>
                      <th scope="col">{L(locale, "类型", "Type")}</th>
                      <th scope="col">{L(locale, "工具 / 协议", "Tool or protocol")}</th>
                      <th scope="col">{L(locale, "客户端", "Client")}</th>
                      <th scope="col">{L(locale, "组件", "Effect")}</th>
                      <th scope="col">{L(locale, "结果", "Result")}</th>
                      <th scope="col" className="fc-num">{L(locale, "耗时", "Duration")}</th>
                    </tr></thead>
                    <tbody>
                      {data.recent.map((row) => (
                        <tr key={row.id}>
                          <td>{fmtDateTime(row.occurredAt)}</td>
                          <td>{row.tool.startsWith("protocol:") ? L(locale, "协议", "Protocol") : L(locale, "工具", "Tool")}</td>
                          <td><code>{row.tool}</code></td>
                          <td>{labelFor(CLIENT_LABELS, row.client, locale)}</td>
                          <td>{row.slug ? <Link className="fc-link" href={"/admin/effects/" + row.slug}>{adminEffectName(row.slug, locale)}</Link> : "–"}</td>
                          <td>{row.success ? <Badge tone="success">{L(locale, "成功", "Success")}</Badge> : <Badge tone="danger" title={row.errorCategory ?? undefined}>{L(locale, "失败", "Failed")}{row.errorCategory ? " · " + labelFor(ERROR_LABELS, row.errorCategory, locale) : ""}</Badge>}</td>
                          <td className="fc-num">{row.durationMs === null ? "–" : fmtDuration(row.durationMs, locale)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
            <Note>{L(locale, "明细统计开始：MCP 调用 ", "Detail tracking start: MCP calls ")}{fmtDateTime(data.trackingStartAt)} · {L(locale, "提示词使用明细", "Prompt usage detail")} {fmtDateTime(data.usageTrackingStartAt)} · {L(locale, "更新于", "updated")} {fmtDateTime(data.updatedAt)}. {data.privacy}</Note>
          </>
        ) : null}
      </div>
    </>
  );
}
