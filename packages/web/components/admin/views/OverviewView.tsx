"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "@/components/providers/Providers";
import { adminEffectName } from "@/lib/admin-effects";
import { fmtDateTime, fmtNum, fmtRatio } from "@/lib/admin-format";
import { CLIENT_LABELS, L, labelFor, METRIC_LABELS, STACK_LABELS, SURFACE_LABELS, countryDisplay } from "@/lib/admin-i18n";
import type { EffectListResponse, OverviewResponse, RealtimeResponse, RegionsResponse, StacksResponse, TrendBucket, TrendsResponse } from "@/lib/admin-types";
import { Icon } from "../AdminShell";
import { BarList, TrendChart, type ChartSeries } from "../Charts";
import { UsageSplitCard } from "../UsageSplitCard";
import { useAdminQuery, useRangeFilter } from "../hooks";
import { AdminErrorState, Badge, Card, DedupBadge, EmptyState, KpiCard, LoadingGrid, Note, PageHeader } from "../ui";

type MetricKey = "pv" | "uv" | "rawUsage" | "effectiveUsage" | "webCopies" | "mcpGets" | "newUsers";
type Granularity = "hour" | "day" | "week" | "month";

const TREND_METRICS: { key: MetricKey; color: string }[] = [
  { key: "pv", color: "var(--ad-blue)" },
  { key: "uv", color: "var(--ad-purple)" },
  { key: "rawUsage", color: "var(--ad-amber)" },
  { key: "effectiveUsage", color: "var(--ad-green)" },
  { key: "webCopies", color: "var(--ad-teal)" },
  { key: "mcpGets", color: "var(--ad-pink)" },
  { key: "newUsers", color: "var(--ad-red)" },
];

const GRANULARITIES: Granularity[] = ["hour", "day", "week", "month"];
const SOURCES = [
  { key: "webEffective", raw: "webRaw", label: "webCopies", color: "var(--ad-teal)" },
  { key: "mcpEffective", raw: "mcpRaw", label: "mcpGets", color: "var(--ad-pink)" },
] as const;

function useRealtime() {
  const { data, error, reload } = useAdminQuery<RealtimeResponse>("realtime");
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") reload(); };
    const timer = window.setInterval(refresh, 45000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [reload]);
  return { data, error, reload };
}

export function OverviewView() {
  const { locale } = useLocale();
  const filter = useRangeFilter();
  const [showTotals, setShowTotals] = useState(false);
  const [bySource, setBySource] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>(["pv", "effectiveUsage", "mcpGets"]);
  const router = useRouter();
  const pathname = usePathname();
  const spString = filter.searchParams.toString();
  const rangeKey = String(filter.params.range ?? "") + ":" + String(filter.params.from ?? "") + ":" + String(filter.params.to ?? "");
  const granParam = filter.searchParams.get("granularity");
  const hourAllowed = (() => {
    if (filter.range === "today" || filter.range === "yesterday" || filter.range === "7d") return true;
    if (filter.range !== "custom") return false;
    const fromMs = Date.parse(filter.from + "T00:00:00Z");
    const toMs = Date.parse(filter.to + "T00:00:00Z");
    if (!Number.isFinite(fromMs) || !Number.isFinite(toMs)) return false;
    return Math.round((toMs - fromMs) / 86400000) + 1 <= 7;
  })();
  const granularity: Granularity | null =
    granParam === "hour" && hourAllowed ? "hour" : granParam === "day" || granParam === "week" || granParam === "month" ? granParam : null;
  function setGranularity(value: Granularity) {
    const next = new URLSearchParams(spString);
    next.set("granularity", value);
    const qs = next.toString();
    router.replace(pathname + (qs ? "?" + qs : ""), { scroll: false });
    setSelectedIndex(null);
  }
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const realtime = useRealtime();

  const overview = useAdminQuery<OverviewResponse>("overview", filter.params);
  const trends = useAdminQuery<TrendsResponse>("trends", { ...filter.params, granularity: granularity ?? undefined });
  const effects = useAdminQuery<EffectListResponse>("effects", { ...filter.params, pageSize: 1 });
  const regions = useAdminQuery<RegionsResponse>("regions", filter.params);
  const stacks = useAdminQuery<StacksResponse>("stacks", filter.params);

  useEffect(() => { setSelectedIndex(null); }, [rangeKey, granularity]);
  useEffect(() => {
    if (selectedIndex !== null && trends.data && selectedIndex >= trends.data.buckets.length) setSelectedIndex(null);
  }, [trends.data, selectedIndex]);

  const selectedBucket: TrendBucket | null = trends.data && selectedIndex !== null ? trends.data.buckets[selectedIndex] ?? null : null;
  const series: ChartSeries[] = useMemo(() => {
    const buckets = trends.data?.buckets;
    if (!buckets) return [];
    if (bySource) return SOURCES.map(({ key, label, color }) => ({
      key, color, label: labelFor(METRIC_LABELS, label, locale), values: buckets.map((bucket) => bucket[key]),
    }));
    return TREND_METRICS.filter((metric) => selectedMetrics.includes(metric.key)).map((metric) => ({
      key: metric.key,
      label: labelFor(METRIC_LABELS, metric.key, locale),
      color: metric.color,
      values: buckets.map((bucket) => bucket.status === "uncollected" && metric.key !== "newUsers" ? null : bucket[metric.key]),
    }));
  }, [trends.data, selectedMetrics, bySource, locale]);

  function toggleMetric(key: MetricKey) {
    setSelectedMetrics((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  }

  if (overview.error && !overview.data) {
    return (
      <>
        <PageHeader title={L(locale, "数据概览", "Overview")} />
        <AdminErrorState error={overview.error} onRetry={() => { window.dispatchEvent(new Event("fc-admin-refresh")); }} locale={locale} />
      </>
    );
  }
  if (!overview.data) {
    return (
      <>
        <PageHeader title={L(locale, "数据概览", "Overview")} />
        <LoadingGrid cards={4} rows={3} locale={locale} />
      </>
    );
  }

  const data = overview.data;
  const m = data.metrics;
  const sourceGroup = ({ key, raw, label, color }: typeof SOURCES[number]) => ({
    label: labelFor(METRIC_LABELS, label, locale), color, effective: m[key], raw: m[raw],
  });
  const prev = data.previous;
  const today = data.today;
  const cum = data.cumulative;
  const legacy = data.legacy;
  const bucketValues = (key: MetricKey) => trends.data ? trends.data.buckets.map((bucket) => bucket.status === "uncollected" ? null : bucket[key]) : undefined;
  const hasUncollected = trends.data?.buckets.some((bucket) => bucket.status === "uncollected") ?? false;
  const rangeLabel = data.range.from + " – " + data.range.to;
  const excludedRate =
    m.rawUsage !== null && m.effectiveUsage !== null && m.rawUsage > 0
      ? (m.rawUsage - m.effectiveUsage) / m.rawUsage
      : null;
  const mostUsed = effects.data?.rankings.most_used.slice(0, 8) ?? [];
  const topCountries = regions.data?.countries.slice(0, 7) ?? [];
  const topStacks = stacks.data ? [...stacks.data.stacks].sort((a, b) => b.raw - a.raw).slice(0, 8) : [];
  const eventWebRaw = Math.max(0, cum.webRaw - legacy.webRaw);
  const eventMcpRaw = Math.max(0, cum.mcpRaw - legacy.mcpRaw);

  return (
    <>
      <PageHeader
        title={L(locale, "数据概览", "Overview")}
        description={
          <>
            {rangeLabel} · {L(locale, "北京时间", "Beijing time")} · <span className="fc-nowrap">{L(locale, "更新于", "Updated")} {fmtDateTime(data.updatedAt).slice(-8)}</span>
            {overview.refreshing ? " · " + L(locale, "更新中", "Refreshing") : ""}
          </>
        }
      >
        <Link className="fc-btn" href={filter.href("/admin/effects")}><Icon name="effects" />{L(locale, "组件分析", "Effects")}</Link>
        <Link className="fc-btn" href={filter.href("/admin/usage")}><Icon name="usage" />{L(locale, "使用记录", "Usage log")}</Link>
      </PageHeader>

      {(m.completeness !== "complete" || m.pv === null || m.uv === null || !m.usageComplete) && (
        <Note>{L(locale, m.messages.zh, m.messages.en)}</Note>
      )}
      <div className="fc-grid-kpi fc-overview-kpis">
        <KpiCard
          label={L(locale, "浏览量", "Page views")}
          value={fmtNum(m.pv)}
          current={m.pv ?? undefined}
          previous={prev?.pv}
          locale={locale}
          series={bucketValues("pv")}
          color="var(--ad-blue)"
          title={L(locale, "选定范围内公开页面的页面浏览量，来自第一方统计。", "Page views on public pages inside the selected range, collected first-party.")}
        />
        <KpiCard
          label={L(locale, "独立访客", "Unique visitors")}
          value={fmtNum(m.uv)}
          current={m.uv ?? undefined}
          previous={prev?.uv}
          locale={locale}
          series={bucketValues("uv")}
          color="var(--ad-purple)"
          title={L(locale, "选定范围内出现过的匿名浏览器访客数，按整个区间去重。", "Distinct anonymous browsers seen inside the selected range.")}
        />
        <KpiCard
          label={L(locale, "有效使用次数", "Effective usage")}
          value={fmtNum(m.effectiveUsage)}
          current={m.effectiveUsage ?? undefined}
          previous={prev?.effectiveUsage}
          locale={locale}
          hint={L(locale, "原始 " + fmtNum(m.rawUsage), "Raw " + fmtNum(m.rawUsage))}
          series={bucketValues("effectiveUsage")}
          color="var(--ad-green)"
          title={L(locale, "网页复制与 MCP 获取按 5 分钟去重规则累计的有效次数。", "Effective web copies plus MCP prompt fetches, deduplicated within 5 minutes.")}
        />
        <KpiCard
          label={L(locale, "MCP 获取", "MCP fetches")}
          value={fmtNum(m.mcpRaw)}
          current={m.mcpRaw ?? undefined}
          previous={prev?.mcpRaw}
          locale={locale}
          hint={L(locale, "有效 " + fmtNum(m.mcpEffective), "Effective " + fmtNum(m.mcpEffective))}
          series={bucketValues("mcpGets")}
          color="var(--ad-pink)"
          title={L(locale, "AI Agent 通过 MCP 成功获取提示词的原始次数。", "Raw successful prompt fetches by AI agents over MCP.")}
        />
      </div>

      <div className="fc-overview-charts">
        <Card
          title={
            <span className="fc-chart-modes" role="group" aria-label={L(locale, "趋势图", "Trend chart")}>
              <button type="button" aria-pressed={!bySource} onClick={() => setBySource(false)}>{L(locale, "访问与使用趋势", "Traffic and usage")}</button>
              <button type="button" aria-pressed={bySource} onClick={() => setBySource(true)}>{L(locale, "有效使用来源", "Effective usage by source")}</button>
            </span>
          }
          action={
            <div className="fc-seg fc-granularity" role="group" aria-label={L(locale, "时间粒度", "Granularity")}>
              {GRANULARITIES.map((item) => {
                const disabled = item === "hour" && !hourAllowed;
                return (
                  <button
                    key={item}
                    type="button"
                    className="fc-seg-btn"
                    aria-pressed={trends.data?.granularity === item}
                    disabled={disabled}
                    title={disabled ? L(locale, "按小时仅支持 7 天以内的范围", "Hourly buckets are available for ranges up to 7 days") : undefined}
                    onClick={() => setGranularity(item)}
                  >
                    {{ hour: L(locale, "按小时", "Hourly"), day: L(locale, "按天", "Daily"), week: L(locale, "按周", "Weekly"), month: L(locale, "按月", "Monthly") }[item]}
                  </button>
                );
              })}
            </div>
          }
        >
          {!bySource && <div className="fc-seg fc-trend-controls" role="group" aria-label={L(locale, "趋势指标", "Trend metrics")}>
            {TREND_METRICS.map((metric) => (
              <button
                key={metric.key}
                type="button"
                className="fc-seg-btn"
                aria-pressed={selectedMetrics.includes(metric.key)}
                onClick={() => toggleMetric(metric.key)}
              >
                <span className="fc-swatch" style={{ background: selectedMetrics.includes(metric.key) ? metric.color : undefined }} aria-hidden="true">{selectedMetrics.includes(metric.key) ? "✓" : ""}</span>
                {labelFor(METRIC_LABELS, metric.key, locale)}
              </button>
            ))}
          </div>}
          {trends.error && !trends.data ? (
            <AdminErrorState error={trends.error} onRetry={trends.reload} locale={locale} />
          ) : !trends.data ? (
            <div className="fc-skeleton fc-skeleton-block" />
          ) : (
            <>
              <TrendChart
                stackedColumns={bySource ? { totalLabel: L(locale, "有效合计", "Effective total") } : undefined}
                labels={trends.data.buckets.map((bucket) => bucket.label)}
                series={series}
                statuses={trends.data.buckets.map((bucket) =>
                  !bySource && selectedMetrics.includes("newUsers") && bucket.newUsers > 0 && bucket.status === "uncollected"
                    ? "partial" : bucket.status)}
                selectedIndex={selectedIndex}
                onSelect={(index) => setSelectedIndex(selectedIndex === index ? null : index)}
                emptyLabel={!bySource && selectedMetrics.length === 0 ? L(locale, "请至少选择一个指标", "Select at least one metric") : L(locale, "所选范围内暂无趋势数据", "No trend data in this range")}
                uncollectedLabel={L(locale, "未采集", "Not collected")}
                ariaLabel={bySource
                  ? L(locale, "有效使用来源堆叠柱状图，方向键切换时段，回车选中", "Effective usage by source. Use arrow keys to move between periods and Enter to select.")
                  : L(locale, "访问与使用趋势图，方向键切换数据点，回车选中", "Traffic and usage trend chart. Use arrow keys to move between points and Enter to select.")}
                hideLegend={!bySource}
                height={246}
              />
              {(trends.data.reasons.length > 0 || trends.data.completeness !== "complete") ? (
                <Note>{L(locale, trends.data.messages.zh, trends.data.messages.en)}</Note>
              ) : null}
              {hasUncollected ? (
                <Note>{L(locale, "灰色区间尚未采集，或没有对应时段的明细。", "Gray bands mark periods without data at this time interval.")}</Note>
              ) : null}
              {selectedBucket ? (
                <div className="fc-selected-panel" role="status">
                  <span>{L(locale, "已选数据点", "Selected point")} <strong>{selectedBucket.label}</strong></span>
                  <Badge tone={selectedBucket.status === "collected" ? "success" : selectedBucket.status === "partial" ? "warn" : "muted"}>
                    {selectedBucket.status === "collected" ? L(locale, "已采集", "Collected") : selectedBucket.status === "partial" ? L(locale, "部分采集", "Partially collected") : L(locale, "未采集", "Not collected")}
                  </Badge>
                  {(selectedBucket.reasons.length > 0 || selectedBucket.completeness !== "complete") ? (
                    <span>{L(locale, selectedBucket.messages.zh, selectedBucket.messages.en)}</span>
                  ) : null}
                  {selectedBucket.status !== "uncollected" ? (
                    <>
                      <span>{labelFor(METRIC_LABELS, "pv", locale)} <strong>{fmtNum(selectedBucket.pv)}</strong></span>
                      <span>{labelFor(METRIC_LABELS, "uv", locale)} <strong>{fmtNum(selectedBucket.uv)}</strong></span>
                      <span>{L(locale, "原始使用", "Raw usage")} <strong>{fmtNum(selectedBucket.rawUsage)}</strong></span>
                      <span>{L(locale, "有效使用", "Effective usage")} <strong>{fmtNum(selectedBucket.effectiveUsage)}</strong></span>
                      <span>{bySource ? L(locale, "有效网页复制", "Effective web copies") : L(locale, "网页复制", "Web copies")} <strong>{fmtNum(bySource ? selectedBucket.webEffective : selectedBucket.webCopies)}</strong></span>
                      <span>{bySource ? L(locale, "有效 MCP 获取", "Effective MCP fetches") : L(locale, "MCP 获取", "MCP fetches")} <strong>{fmtNum(bySource ? selectedBucket.mcpEffective : selectedBucket.mcpGets)}</strong></span>
                      <span>{L(locale, "新增用户", "New users")} <strong>{fmtNum(selectedBucket.newUsers)}</strong></span>
                    </>
                  ) : (
                    <span>{L(locale, "该时段没有访问或使用明细", "No traffic or usage details for this period")}{selectedBucket.newUsers > 0 ? " · " + L(locale, "新增用户 ", "New users ") + fmtNum(selectedBucket.newUsers) : ""}</span>
                  )}
                </div>
              ) : (
                <Note>{bySource
                  ? L(locale, "柱高表示该时段的有效使用总次数。点击柱子或按回车查看明细。", "Each column shows total effective usage. Click a column or press Enter for details.")
                  : L(locale, "可多选指标进行对比。点击数据点或按回车查看详情。", "Select metrics to compare. Click a point or press Enter for details.")}</Note>
              )}
            </>
          )}
        </Card>
        <Card
          className="fc-live"
          title={L(locale, "实时数据", "Live activity")}
          action={
            realtime.error ? <Badge tone="warn">{L(locale, "更新失败", "Update failed")}</Badge> :
            realtime.data ? <Badge tone="success"><span className="fc-badge-dot" />{fmtDateTime(realtime.data.generatedAt).slice(-8)}</Badge> : null
          }
        >
          {!realtime.data ? (
            realtime.error ? <AdminErrorState error={realtime.error} onRetry={realtime.reload} locale={locale} /> : <div className="fc-skeleton fc-skeleton-block" />
          ) : (
            <>
              <div className="fc-live-visitors">
                <span>{L(locale, "最近 5 分钟活跃访客", "Active visitors in the last 5 minutes")}</span>
                <strong>{fmtNum(realtime.data.activeVisitors5m)}</strong>
              </div>
              <div className="fc-live-window">{L(locale, "最近 30 分钟", "Last 30 minutes")}</div>
              <dl className="fc-live-list">
                <div><dt><Icon name="pages" />{labelFor(METRIC_LABELS, "pv", locale)}</dt><dd>{fmtNum(realtime.data.pv30m)}</dd></div>
                <div><dt><Icon name="usage" />{labelFor(METRIC_LABELS, "webCopies", locale)}</dt><dd>{fmtNum(realtime.data.webCopies30m)}</dd></div>
                <div><dt><Icon name="mcp" />{labelFor(METRIC_LABELS, "mcpGets", locale)}</dt><dd>{fmtNum(realtime.data.mcpGets30m)}</dd></div>
              </dl>
              <div className="fc-live-foot">
                <Note>{L(locale, "每 45 秒自动刷新", "Refreshes every 45 seconds")}</Note>
                <a className="fc-link fc-small" href="#recent">{L(locale, "最近记录", "Recent usage")}</a>
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="fc-grid fc-grid-2">
        <Card
          title={L(locale, "热门动效组件", "Top effects")}
          subtitle={L(locale, "按有效使用次数排序，点击进入组件详情", "Ranked by effective usage. Open a row for details.")}
          action={<Link className="fc-link fc-small" href={filter.href("/admin/effects")}>{L(locale, "全部组件", "All effects")}</Link>}
        >
          {!effects.data ? (
            effects.error ? <EmptyState>{L(locale, "排行暂时无法加载", "Rankings are unavailable")}</EmptyState> : <div className="fc-skeleton fc-skeleton-block" />
          ) : (
            <BarList
              ranked
              items={mostUsed.map((item) => ({
                key: item.slug,
                label: adminEffectName(item.slug, locale),
                value: item.value,
                href: filter.href("/admin/effects/" + item.slug),
              }))}
              color="var(--ad-blue)"
              emptyLabel={L(locale, "所选范围内暂无组件使用记录", "No effect usage in this range")}
            />
          )}
        </Card>

        <UsageSplitCard
          title={L(locale, "使用来源分布", "Usage by source")}
          groups={[sourceGroup(SOURCES[0]), sourceGroup(SOURCES[1])]}
        >
          <div className="fc-details">
            <div className="fc-metrics-line">
              <span>{L(locale, "原始合计", "Raw total")} <strong>{fmtNum(m.rawUsage)}</strong></span>
              <span>{L(locale, "有效合计", "Effective total")} <strong>{fmtNum(m.effectiveUsage)}</strong></span>
              <span>{L(locale, "未计入比例", "Excluded share")} <strong>{fmtRatio(excludedRate)}</strong></span>
            </div>
            <Note>{L(locale, "未计入比例 =（原始次数 - 有效次数）/ 原始次数。包括重复操作和缺少身份信息的记录。", "Excluded share = (raw - effective) / raw. This includes repeats and records without a reliable identity.")}</Note>
          </div>
        </UsageSplitCard>

        <Card
          title={L(locale, "来源地区", "Top regions")}
          subtitle={L(locale, "按页面访问量排序，离线 IP 库近似识别", "Ranked by page views, estimated with a local offline IP database")}
          action={<Link className="fc-link fc-small" href={filter.href("/admin/regions")}>{L(locale, "地域分析", "Regions")}</Link>}
        >
          {!regions.data ? (
            regions.error ? <EmptyState>{L(locale, "地区数据暂时无法加载", "Region data is unavailable")}</EmptyState> : <div className="fc-skeleton fc-skeleton-block" />
          ) : (
            <BarList
              ranked
              items={topCountries.map((item) => ({
                key: item.country,
                label: countryDisplay(item.country, locale),
                value: item.pv,
                secondary: L(locale, "使用 " + fmtNum(item.rawUsage), "Use " + fmtNum(item.rawUsage)),
              }))}
              color="var(--ad-green)"
              emptyLabel={L(locale, "所选范围内暂无地区数据", "No region data in this range")}
            />
          )}
        </Card>

        <Card
          title={L(locale, "技术栈偏好", "Stack preferences")}
          subtitle={L(locale, "按原始使用次数排序，包含网页与 MCP", "Ranked by raw usage across web and MCP")}
        >
          {!stacks.data ? (
            stacks.error ? <EmptyState>{L(locale, "技术栈数据暂时无法加载", "Stack data is unavailable")}</EmptyState> : <div className="fc-skeleton fc-skeleton-block" />
          ) : (
            <BarList
              items={topStacks.map((item) => ({
                key: item.stack,
                label: labelFor(STACK_LABELS, item.stack, locale),
                value: item.raw,
                secondary: L(locale, "有效 " + fmtNum(item.effective), "Effective " + fmtNum(item.effective)),
              }))}
              color="var(--ad-purple)"
              emptyLabel={L(locale, "所选范围内暂无技术栈使用数据", "No stack usage in this range")}
            />
          )}
        </Card>
      </div>

      <Card
        title={L(locale, "今日与累计数据", "Today and all time")}
        subtitle={L(locale, "按北京时间统计，不受顶部日期范围影响", "Uses Beijing time, independent of the date filter")}
        action={
          <div className="fc-seg" role="group" aria-label={L(locale, "统计时段", "Summary period")}>
            <button type="button" className="fc-seg-btn" aria-pressed={!showTotals} onClick={() => setShowTotals(false)}>{L(locale, "今日概况", "Today")}</button>
            <button type="button" className="fc-seg-btn" aria-pressed={showTotals} onClick={() => setShowTotals(true)}>{L(locale, "累计数据", "All time")}</button>
          </div>
        }
      >
        {showTotals ? (
          <div className="fc-grid-kpi">
            <KpiCard label={L(locale, "累计原始使用", "Cumulative raw usage")} value={fmtNum(cum.rawUsage)} locale={locale} hint={L(locale, "网页 " + fmtNum(cum.webRaw) + " · MCP " + fmtNum(cum.mcpRaw), "Web " + fmtNum(cum.webRaw) + " · MCP " + fmtNum(cum.mcpRaw))} />
            <KpiCard label={L(locale, "累计有效使用", "Cumulative effective usage")} value={fmtNum(cum.effectiveUsage)} locale={locale} hint={L(locale, "网页 " + fmtNum(cum.webEffective) + " · MCP " + fmtNum(cum.mcpEffective), "Web " + fmtNum(cum.webEffective) + " · MCP " + fmtNum(cum.mcpEffective))} />
            <KpiCard label={L(locale, "网页复制（累计）", "Web copies (total)")} value={fmtNum(cum.webRaw)} locale={locale} hint={L(locale, "有效 " + fmtNum(cum.webEffective), "Effective " + fmtNum(cum.webEffective))} />
            <KpiCard label={L(locale, "MCP 获取（累计）", "MCP fetches (total)")} value={fmtNum(cum.mcpRaw)} locale={locale} hint={L(locale, "有效 " + fmtNum(cum.mcpEffective), "Effective " + fmtNum(cum.mcpEffective))} />
            <KpiCard label={L(locale, "注册用户总数", "Registered users")} value={fmtNum(cum.users)} locale={locale} hint={L(locale, "今日新增 " + fmtNum(today.newUsers), "Today +" + fmtNum(today.newUsers))} />
            <KpiCard label={L(locale, "收藏总数", "Favorites")} value={fmtNum(cum.favorites)} locale={locale} hint={L(locale, "今日新增 " + fmtNum(today.favoritesAdded), "Today +" + fmtNum(today.favoritesAdded))} />
            <KpiCard label={L(locale, "点赞总数", "Likes")} value={fmtNum(cum.likes)} locale={locale} hint={L(locale, "今日新增 " + fmtNum(today.likesAdded), "Today +" + fmtNum(today.likesAdded))} />
            <KpiCard label={L(locale, "已发布组件", "Published effects")} value={fmtNum(cum.effects)} locale={locale} hint={L(locale, "来自当前线上注册表", "From the live registry")} />
          </div>
        ) : (
          <div className="fc-info-grid">
            <div className="fc-info-cell"><div className="label">{L(locale, "今日浏览量 PV", "Today PV")}</div><div className="value">{fmtNum(today.pv)}</div></div>
            <div className="fc-info-cell"><div className="label">{L(locale, "今日独立访客 UV", "Today UV")}</div><div className="value">{fmtNum(today.uv)}</div></div>
            <div className="fc-info-cell"><div className="label">{L(locale, "今日原始使用", "Today raw usage")}</div><div className="value">{fmtNum(today.rawUsage)}</div></div>
            <div className="fc-info-cell"><div className="label">{L(locale, "今日有效使用", "Today effective usage")}</div><div className="value">{fmtNum(today.effectiveUsage)}</div></div>
            <div className="fc-info-cell"><div className="label">{L(locale, "今日网页复制", "Today web copies")}</div><div className="value">{fmtNum(today.webRaw)}</div></div>
            <div className="fc-info-cell"><div className="label">{L(locale, "今日 MCP 获取", "Today MCP fetches")}</div><div className="value">{fmtNum(today.mcpRaw)}</div></div>
            <div className="fc-info-cell"><div className="label">{L(locale, "今日新增用户", "New users today")}</div><div className="value">{fmtNum(today.newUsers)}</div></div>
            <div className="fc-info-cell"><div className="label">{L(locale, "今日新增收藏 / 点赞", "Favorites / likes today")}</div><div className="value">{fmtNum(today.favoritesAdded)} / {fmtNum(today.likesAdded)}</div></div>
          </div>
        )}
      </Card>

      <Card
        id="recent"
        title={L(locale, "最近使用记录", "Recent usage")}
        subtitle={L(locale, "最新发生的网页复制与 MCP 获取，包含未计入有效次数的重复事件", "Newest web copies and MCP fetches, including repeats excluded from effective usage")}
        action={<Link className="fc-link fc-small" href={filter.href("/admin/usage")}>{L(locale, "查看全部记录", "Open usage log")}</Link>}
      >
        {!realtime.data ? (
          <EmptyState>{realtime.error ? L(locale, "暂时无法加载，稍后会自动重试。", "Recent usage is unavailable. We’ll retry shortly.") : L(locale, "正在读取最近使用记录", "Loading recent usage")}</EmptyState>
        ) : realtime.data.recent.length === 0 ? (
          <EmptyState>{L(locale, "还没有使用明细。上线后发生的网页复制和 MCP 获取会显示在这里。", "No usage details yet. Web copies and MCP fetches recorded after launch will appear here.")}</EmptyState>
        ) : (
          <div className="fc-table-wrap">
            <table className="fc-table">
              <thead>
                <tr>
                  <th>{L(locale, "时间（北京时间）", "Time (Beijing)")}</th>
                  <th>{L(locale, "组件", "Effect")}</th>
                  <th>{L(locale, "来源", "Source")}</th>
                  <th>{L(locale, "地区", "Region")}</th>
                  <th>{L(locale, "状态", "Status")}</th>
                </tr>
              </thead>
              <tbody>
                {realtime.data.recent.map((row) => (
                  <tr key={row.id}>
                    <td className="fc-mono">{fmtDateTime(row.occurredAt)}</td>
                    <td>{adminEffectName(row.slug ?? "", locale)}</td>
                    <td>
                      {row.source === "web"
                        ? L(locale, "网页复制", "Web copy") + " · " + labelFor(SURFACE_LABELS, row.surface ?? "other", locale)
                        : "MCP · " + labelFor(CLIENT_LABELS, row.client ?? "unknown", locale)}
                    </td>
                    <td>{row.country ? countryDisplay(row.country, locale) + (row.region ? " · " + row.region : "") : L(locale, "未知", "Unknown")}</td>
                    <td><DedupBadge reason={row.dedupReason} locale={locale} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card
        title={L(locale, "统计口径与历史数据", "Definitions and historical data")}
        subtitle={L(locale, "累计次数包含现存明细和没有明细的使用次数", "Cumulative usage includes events with and without retained details")}
      >
        <div className="fc-info-grid">
          <div className="fc-info-cell">
            <div className="label">{L(locale, "最早可查明细", "Earliest available detail")}</div>
            <div className="value" style={{ fontSize: 13 }}>{data.starts.trackingStartAt ? fmtDateTime(data.starts.trackingStartAt) : L(locale, "尚未开始采集", "Not collected yet")}</div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "可信采集起点", "Trusted collection start")}</div>
            <div className="value" style={{ fontSize: 13 }}>
              {data.collectionStart
                ? data.collectionStart.day + " · " + (data.collectionStart.source === "marker"
                  ? L(locale, "首次写入时记录", "Recorded on first write")
                  : L(locale, "由已归档汇总确认", "Confirmed by archived summaries"))
                : L(locale, "尚未确认", "Not confirmed")}
            </div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "累计网页复制", "Total web copies")}</div>
            <div className="value">{fmtNum(cum.webRaw)}</div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "无明细网页复制", "Web copies without details")}</div>
            <div className="value">{fmtNum(legacy.webRaw)}</div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "上线后可查明细网页复制", "Web copies with details")}</div>
            <div className="value">{fmtNum(eventWebRaw)}</div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "累计 MCP 获取", "Total MCP fetches")}</div>
            <div className="value">{fmtNum(cum.mcpRaw)}</div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "无明细 MCP 获取", "MCP fetches without details")}</div>
            <div className="value">{fmtNum(legacy.mcpRaw)}</div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "上线后可查明细 MCP", "MCP fetches with details")}</div>
            <div className="value">{fmtNum(eventMcpRaw)}</div>
          </div>
          <div className="fc-info-cell">
            <div className="label">{L(locale, "页面访问明细开始", "Page view details since")}</div>
            <div className="value" style={{ fontSize: 13 }}>{data.starts.pageViewDetailStartAt ? fmtDateTime(data.starts.pageViewDetailStartAt) : L(locale, "尚未开始采集", "Not collected yet")}</div>
          </div>
        </div>
        <div className="fc-details">
          <Note>
            {L(
              locale,
              "无明细次数包括开始采集前的计数、已清理的记录和未成功写入明细的操作。按日期查询时用已有日汇总补齐浏览量和使用次数。无法确定日期的次数只计入累计值，无法确定地区的次数不参与地域分析。",
              "Counts without details include earlier totals, expired records, and events whose details could not be saved. Date filters use available daily summaries to fill gaps in views and usage. Undated counts appear only in cumulative totals. Regional reports use retained details.",
            )}
          </Note>
        </div>
      </Card>
    </>
  );
}
