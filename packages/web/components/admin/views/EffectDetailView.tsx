"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import {useAdminEffects} from "../useAdminEffects";
import { adminGroupLabel } from "@/lib/admin-effects";
import { effectReportHref } from "@/lib/admin-effect-search";
import { fmtDateTime, fmtNum } from "@/lib/admin-format";
import { CLIENT_LABELS, L, labelFor, LANG_LABELS, pick, SOURCE_LABELS, STACK_LABELS, SURFACE_LABELS, VARIANT_LABELS, countryDisplay, type AdminLocale } from "@/lib/admin-i18n";
import type { EffectDetailResponse } from "@/lib/admin-types";
import { BarList, ColumnChart, LineChart, type ChartSeries } from "../Charts";
import { useAdminQuery, useCsvExport, useRangeFilter } from "../hooks";
import { AdminErrorState, Card, DedupBadge, EmptyState, ExportMessage, KpiCard, LoadingGrid, Note, PageHeader } from "../ui";

function beijingDayOf(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function EffectDetailView({ slug }: { slug: string }) {
  const { locale } = useLocale();
  const {adminEffectBySlug}=useAdminEffects();
  const filter = useRangeFilter();
  const requestedSource = filter.searchParams.get("source");
  const source = requestedSource === "web" || requestedSource === "mcp" ? requestedSource : "all";
  const showWeb = source !== "mcp";
  const showMcp = source !== "web";
  const params = { ...filter.params, source };
  const detail = useAdminQuery<EffectDetailResponse>("effects/" + slug, params);
  const exporter = useCsvExport("effects");
  const meta = adminEffectBySlug[slug];

  const series: ChartSeries[] = useMemo(() => {
    if (!detail.data) return [];
    return [
      { key: "webRaw", label: L(locale, "网页复制原始", "Web raw"), color: "var(--ad-blue)", values: detail.data.series.map((row) => row.webRaw) },
      { key: "webEffective", label: L(locale, "网页复制有效", "Web effective"), color: "var(--ad-green)", values: detail.data.series.map((row) => row.webEffective) },
      { key: "mcpRaw", label: L(locale, "MCP 获取原始", "MCP raw"), color: "var(--ad-pink)", values: detail.data.series.map((row) => row.mcpRaw) },
      { key: "mcpEffective", label: L(locale, "MCP 获取有效", "MCP effective"), color: "var(--ad-purple)", values: detail.data.series.map((row) => row.mcpEffective) },
    ].filter((item) => source === "all" || item.key.startsWith(source));
  }, [detail.data, locale, source]);

  if (detail.error && !detail.data) {
    return (
      <>
        <PageHeader title={meta ? meta.name[locale] : slug} />
        <AdminErrorState error={detail.error} onRetry={detail.reload} locale={locale} />
      </>
    );
  }
  if (!detail.data) {
    return (
      <>
        <PageHeader title={meta ? meta.name[locale] : slug} />
        <LoadingGrid cards={4} rows={2} locale={locale} />
      </>
    );
  }

  const data = detail.data;
  const row = data.row;
  const startDay = beijingDayOf(data.trackingStartAt);
  const name = meta ? meta.name[locale] : slug;
  const usageParams = new URLSearchParams();
  if (filter.params.range) usageParams.set("range", String(filter.params.range));
  if (filter.params.from) usageParams.set("from", String(filter.params.from));
  if (filter.params.to) usageParams.set("to", String(filter.params.to));
  usageParams.set("slug", slug);
  const usageHref = effectReportHref("/admin/usage?" + usageParams.toString(), source);

  const statuses = data.series.map((item) => {
    if (!startDay) return "uncollected" as const;
    return item.day >= startDay ? "collected" as const : "uncollected" as const;
  });

  function exportCsv() {
    void exporter.run(
      { ...params, slugs: slug, locale },
      (result) => L(locale, "已导出 " + fmtNum(result.count) + " 条组件统计", "Exported " + fmtNum(result.count) + " effect rows"),
      L(locale, "导出失败", "Export failed"),
    );
  }

  const sourceItems = [...data.sources].sort((a, b) => b.raw - a.raw).map((item) => ({
    key: item.source + ":" + item.key,
    label: (item.source === "web" ? L(locale, "网页复制", "Web copy") + " · " : "MCP · ") + (item.source === "web" ? labelFor(SURFACE_LABELS, item.key, locale) : labelFor(CLIENT_LABELS, item.key, locale)),
    value: item.raw,
    secondary: L(locale, "有效 " + fmtNum(item.effective), "Effective " + fmtNum(item.effective)),
  }));

  const countryItems = data.countries.slice(0, 8).map((item) => ({
    key: "country:" + (item.country ?? "unknown"),
    label: countryDisplay(item.country ?? "unknown", locale),
    value: item.raw,
    secondary: L(locale, "有效 " + fmtNum(item.effective), "Effective " + fmtNum(item.effective)),
  }));

  const regionItems = data.regions.slice(0, 8).map((item) => ({
    key: "region:" + (item.country ?? "unknown") + ":" + (item.region ?? "unknown"),
    label: (item.country ? countryDisplay(item.country, locale) : L(locale, "未知", "Unknown")) + (item.region && item.region !== "unknown" ? " · " + item.region : ""),
    value: item.raw,
    secondary: L(locale, "有效 " + fmtNum(item.effective), "Effective " + fmtNum(item.effective)),
  }));

  const variantItems = [...data.variants].sort((a, b) => b.raw - a.raw).map((item) => ({
    key: "variant:" + item.variant,
    label: labelFor(VARIANT_LABELS, item.variant, locale),
    value: item.raw,
    secondary: L(locale, "有效 " + fmtNum(item.effective), "Effective " + fmtNum(item.effective)),
  }));

  const langItems = [...data.langs].sort((a, b) => b.raw - a.raw).map((item) => ({
    key: "lang:" + item.lang,
    label: labelFor(LANG_LABELS, item.lang, locale),
    value: item.raw,
    secondary: L(locale, "有效 " + fmtNum(item.effective), "Effective " + fmtNum(item.effective)),
  }));

  const stacked = [...data.stacks].sort((a, b) => (b.webRaw + b.mcpRaw) - (a.webRaw + a.mcpRaw));

  return (
    <>
      <PageHeader
        title={name}
        description={
          <span className="fc-detail-slug">
            <Link className="fc-link" href={effectReportHref(filter.href("/admin/effects"), source)}>{L(locale, "组件分析", "Effects")}</Link>
            {" / "}{slug} · {pick(locale, SOURCE_LABELS[source])} · {data.range.from} ~ {data.range.to}
          </span>
        }
      >
        <ExportMessage message={exporter.message} />
        <button type="button" className="fc-btn" onClick={exportCsv} disabled={exporter.exporting}>
          {exporter.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出 CSV", "Export CSV")}
        </button>
      </PageHeader>

      <Card>
        <div className="fc-detail-hero">
          <div className="fc-detail-title">
            {meta ? <div className="fc-muted fc-small">{meta.tagline[locale]}</div> : null}
            <div className="fc-row fc-small">
              <span className="fc-badge fc-badge-accent">{meta ? adminGroupLabel(meta.group, locale) : ""}</span>
              <span className="fc-muted">{L(locale, "数据更新于 ", "Updated ")} {fmtDateTime(data.updatedAt)}</span>
            </div>
          </div>
          <div className="fc-detail-actions">
            <Link className="fc-btn" href={usageHref}>{L(locale, "筛选该组件的使用事件", "Filter usage events for this effect")}</Link>
            <a className="fc-btn" href={"/effects/" + slug} target="_blank" rel="noreferrer">{L(locale, "打开官网动效页", "Open public effect page")}</a>
          </div>
        </div>
      </Card>

      <div className="fc-grid-kpi">
        <KpiCard label={L(locale, "详情页浏览量", "Detail page views")} value={fmtNum(row.detailPv)} locale={locale} color="var(--ad-blue)" />
        <KpiCard label={L(locale, "详情页独立访客", "Detail page visitors")} value={fmtNum(row.detailUv)} locale={locale} color="var(--ad-purple)" />
        {showWeb && <KpiCard label={L(locale, "网页复制有效", "Effective web copies")} value={fmtNum(row.webEffective)} locale={locale} hint={L(locale, "原始 " + fmtNum(row.webRaw) + " · 重复 " + fmtNum(row.webRepeats), "Raw " + fmtNum(row.webRaw) + " · Repeats " + fmtNum(row.webRepeats))} color="var(--ad-green)" />}
        {showMcp && <KpiCard label={L(locale, "MCP 获取有效", "Effective MCP fetches")} value={fmtNum(row.mcpEffective)} locale={locale} hint={L(locale, "原始 " + fmtNum(row.mcpRaw) + " · 重复 " + fmtNum(row.mcpRepeats), "Raw " + fmtNum(row.mcpRaw) + " · Repeats " + fmtNum(row.mcpRepeats))} color="var(--ad-pink)" />}
      </div>

      <Card title={L(locale, "使用概览", "Usage summary")} subtitle={L(locale, "增长比较最近 7 天与前 7 天。详情页流量、收藏和点赞不按使用来源拆分。", "Growth compares the latest 7 days with the prior 7 days. Detail page traffic, favorites, and likes cover all sources.")}>
        <div className="fc-info-grid">
          <div className="fc-info-cell"><div className="label">{L(locale, "总原始使用次数", "Total raw usage")}</div><div className="value">{fmtNum(row.totalRaw)}</div></div>
          <div className="fc-info-cell"><div className="label">{L(locale, "总有效使用次数", "Total effective usage")}</div><div className="value">{fmtNum(row.totalEffective)}</div></div>
          {showWeb && <div className="fc-info-cell"><div className="label">{L(locale, "人均有效复制", "Effective copies per visitor")}</div><div className="value">{row.webConversion?.toFixed(2) ?? "–"}</div></div>}
          <div className="fc-info-cell"><div className="label">{L(locale, "当前收藏 / 点赞", "Current favorites / likes")}</div><div className="value">{fmtNum(row.favorites)} / {fmtNum(row.likes)}</div></div>
          <div className="fc-info-cell"><div className="label">{L(locale, "最近使用时间", "Last used")}</div><div className="value" style={{ fontSize: 13 }}>{row.lastUsedAt ? fmtDateTime(row.lastUsedAt) : L(locale, "暂无", "None")}</div></div>
          <div className="fc-info-cell"><div className="label">{L(locale, "重复次数", "Repeats")}</div><div className="value">{fmtNum(row.repeats)}</div></div>
          <div className="fc-info-cell"><div className="label">{L(locale, "近 7 天有效增长", "Effective growth, 7 days")}</div><div className="value">{row.growth > 0 ? "+" : ""}{fmtNum(row.growth)}</div></div>
          <div className="fc-info-cell"><div className="label">{L(locale, "最早可查使用明细", "Earliest available usage")}</div><div className="value" style={{ fontSize: 13 }}>{data.trackingStartAt ? fmtDateTime(data.trackingStartAt) : L(locale, "暂无明细", "No records")}</div></div>
        </div>
        {showWeb && <Note>{L(locale, "人均有效复制用各网页入口的有效复制明细数除以详情页独立访客数，访客少于 10 人时不显示。", "Effective copies per visitor uses available web copies from all entry points divided by unique detail page visitors. Hidden for fewer than 10 visitors.")}</Note>}
        {row.legacy ? (
          <div className="fc-details">
            <Note>
              {L(locale, "全部时间包含没有对应明细的历史使用 " + fmtNum(row.legacy.webRaw + row.legacy.mcpRaw) + " 次，其中有效 " + fmtNum(row.legacy.webEffective + row.legacy.mcpEffective) + " 次。浏览量、访客、重复次数、入口、地区和时间分布只统计现存明细。", "All-time usage includes " + fmtNum(row.legacy.webRaw + row.legacy.mcpRaw) + " events without retained details, including " + fmtNum(row.legacy.webEffective + row.legacy.mcpEffective) + " effective uses. Views, visitors, repeats, entry points, regions, and time breakdowns use available records only.")}
            </Note>
          </div>
        ) : null}
      </Card>

      <Card title={L(locale, "使用趋势", "Usage trend")} subtitle={L(locale, "按北京时间的自然日", "Beijing calendar days")}>
        <LineChart
          labels={data.series.map((item) => item.day)}
          series={series}
          statuses={statuses}
          emptyLabel={L(locale, "所选范围内暂无使用明细", "No usage details in this range")}
          uncollectedLabel={L(locale, "未采集", "Not collected")}
          ariaLabel={L(locale, "组件使用趋势图", "Effect usage trend chart")}
          height={260}
        />
        {statuses.some((status) => status === "uncollected") ? (
          <Note>{L(locale, "灰色区间没有可查的明细。", "Gray bands mark periods without available detail records.")}</Note>
        ) : null}
      </Card>

      <div className="fc-two-col">
        <Card title={L(locale, "使用来源分布", "Usage by source")} subtitle={source === "all" ? L(locale, "网页入口与 MCP 客户端", "Web entry points and MCP clients") : pick(locale, SOURCE_LABELS[source])}>
          <BarList items={sourceItems} color="var(--ad-blue)" emptyLabel={L(locale, "暂无来源明细", "No source details")} />
        </Card>
        <Card title={L(locale, "来源地区", "Regions")} subtitle={L(locale, "离线 IP 库近似识别，未知表示无法识别", "Approximate offline IP lookup; Unknown means unrecognized")}>
          <BarList items={countryItems} color="var(--ad-green)" emptyLabel={L(locale, "暂无地区明细", "No region details")} />
          <div className="fc-details">
            <div className="fc-card-sub" style={{ marginBottom: 6 }}>{L(locale, "省级地区", "Sub-national regions")}</div>
            <BarList items={regionItems} color="var(--ad-teal)" emptyLabel={L(locale, "暂无省份数据", "No province data")} />
          </div>
        </Card>
      </div>

      <div className="fc-two-col">
        <Card title={L(locale, "技术栈分布", "Stack distribution")}>
          {stacked.length === 0 ? <EmptyState>{L(locale, "暂无技术栈数据", "No stack data")}</EmptyState> : (
            <table className="fc-mini-table">
              <thead>
                <tr>
                  <th>{L(locale, "技术栈", "Stack")}</th>
                  {showWeb && <th className="fc-num">{L(locale, "网页原始", "Web raw")}</th>}
                  {showWeb && <th className="fc-num">{L(locale, "网页有效", "Web eff.")}</th>}
                  {showMcp && <th className="fc-num">{L(locale, "MCP 原始", "MCP raw")}</th>}
                  {showMcp && <th className="fc-num">{L(locale, "MCP 有效", "MCP eff.")}</th>}
                </tr>
              </thead>
              <tbody>
                {stacked.map((item) => (
                  <tr key={item.stack}>
                    <td>{labelFor(STACK_LABELS, item.stack, locale)}</td>
                    {showWeb && <td className="fc-num">{fmtNum(item.webRaw)}</td>}
                    {showWeb && <td className="fc-num">{fmtNum(item.webEffective)}</td>}
                    {showMcp && <td className="fc-num">{fmtNum(item.mcpRaw)}</td>}
                    {showMcp && <td className="fc-num">{fmtNum(item.mcpEffective)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card title={L(locale, "提示词版本与语言", "Prompt variant and language")}>
          <div className="fc-card-sub" style={{ marginBottom: 6 }}>{L(locale, "提示词版本", "Prompt variant")}</div>
          <BarList items={variantItems} color="var(--ad-amber)" emptyLabel={L(locale, "暂无版本数据", "No variant data")} />
          <div className="fc-details">
            <div className="fc-card-sub" style={{ marginBottom: 6 }}>{L(locale, "提示词语言", "Prompt language")}</div>
            <BarList items={langItems} color="var(--ad-purple)" emptyLabel={L(locale, "暂无语言数据", "No language data")} />
          </div>
        </Card>
      </div>

      <Card title={L(locale, "使用时间分布", "Usage by hour")} subtitle={L(locale, "按北京时间 0 至 23 时统计原始次数，悬停查看有效次数", "Raw events by Beijing hour (0 to 23); hover for effective counts")}>
        <ColumnChart
          items={data.hourly.map((item) => ({
            key: String(item.hour),
            label: item.hour + ":00",
            value: item.raw,
            secondary: L(locale, "有效 " + fmtNum(item.effective), "Effective " + fmtNum(item.effective)),
          }))}
          height={130}
          color="var(--ad-blue)"
          emptyLabel={L(locale, "暂无时间分布数据", "No hourly data")}
        />
      </Card>

      {data.legacyBreakdown.length > 0 ? (
        <Card title={L(locale, "历史汇总构成", "Historical usage")} subtitle={L(locale, "累计使用中没有对应明细的部分，仅在全部时间范围展示", "Counts without retained details, shown only for All time")}>
          <div className="fc-table-wrap">
            <table className="fc-table">
              <thead>
                <tr>
                  <th>{L(locale, "来源", "Source")}</th>
                  <th>{L(locale, "技术栈", "Stack")}</th>
                  <th>{L(locale, "版本", "Variant")}</th>
                  <th>{L(locale, "语言", "Language")}</th>
                  <th>{L(locale, "客户端", "Client")}</th>
                  <th className="fc-num">{L(locale, "原始", "Raw")}</th>
                  <th className="fc-num">{L(locale, "有效", "Effective")}</th>
                </tr>
              </thead>
              <tbody>
                {data.legacyBreakdown.map((item, index) => (
                  <tr key={index}>
                    <td>{labelFor(SOURCE_LABELS, item.source, locale)}</td>
                    <td>{labelFor(STACK_LABELS, item.stack, locale)}</td>
                    <td>{labelFor(VARIANT_LABELS, item.variant, locale)}</td>
                    <td>{labelFor(LANG_LABELS, item.lang, locale)}</td>
                    <td>{item.client ? labelFor(CLIENT_LABELS, item.client, locale) : L(locale, "无", "None")}</td>
                    <td className="fc-num">{fmtNum(item.raw)}</td>
                    <td className="fc-num">{fmtNum(item.effective)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      <Card
        title={L(locale, "最近使用记录", "Recent usage")}
        subtitle={L(locale, "最新 20 条明细，继续筛选请进入使用记录页", "Latest 20 events. Open the usage log to filter further.")}
        action={<Link className="fc-link fc-small" href={usageHref}>{L(locale, "查看全部记录", "Open usage log")}</Link>}
      >
        {data.recent.length === 0 ? (
          <EmptyState>{L(locale, "所选范围内暂无该组件的使用明细", "No usage details for this effect in the selected range")}</EmptyState>
        ) : (
          <RecentTable rows={data.recent} locale={locale} />
        )}
      </Card>
    </>
  );
}

function RecentTable({ rows, locale }: { rows: EffectDetailResponse["recent"]; locale: AdminLocale }) {
  return (
    <div className="fc-table-wrap">
      <table className="fc-table">
        <thead>
          <tr>
            <th>{L(locale, "时间（北京时间）", "Time (Beijing)")}</th>
            <th>{L(locale, "来源", "Source")}</th>
            <th>{L(locale, "技术栈 / 版本 / 语言", "Stack / variant / language")}</th>
            <th>{L(locale, "地区", "Region")}</th>
            <th>{L(locale, "登录状态", "Session")}</th>
            <th>{L(locale, "去重状态", "Dedup status")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="fc-mono">{fmtDateTime(row.occurredAt)}</td>
              <td>
                {row.source === "web"
                  ? L(locale, "网页复制", "Web copy") + " · " + labelFor(SURFACE_LABELS, row.surface ?? "other", locale)
                  : "MCP · " + labelFor(CLIENT_LABELS, row.client ?? "unknown", locale)}
              </td>
              <td>{labelFor(STACK_LABELS, row.stack, locale)} / {labelFor(VARIANT_LABELS, row.variant, locale)} / {labelFor(LANG_LABELS, row.lang, locale)}</td>
              <td>{row.country ? countryDisplay(row.country, locale) + (row.region ? " · " + row.region : "") + (row.city ? " · " + row.city : "") : L(locale, "未知", "Unknown")}</td>
              <td>{row.authenticated ? L(locale, "已登录", "Signed in") : L(locale, "游客", "Guest")}</td>
              <td><DedupBadge reason={row.dedupReason} locale={locale} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
