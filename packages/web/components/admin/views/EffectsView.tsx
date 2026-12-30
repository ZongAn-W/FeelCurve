"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/providers/Providers";
import { adminEffectName, adminEffects, adminGroupOptions, adminEffectBySlug } from "@/lib/admin-effects";
import { fmtDateTime, fmtNum, fmtRatio } from "@/lib/admin-format";
import { L, labelFor, pick, SOURCE_LABELS, STACK_LABELS, type LText } from "@/lib/admin-i18n";
import type { EffectListResponse, EffectRow, RankingItem } from "@/lib/admin-types";
import { BarList } from "../Charts";
import { useAdminQuery, useCsvExport, useDebouncedValue, useRangeFilter } from "../hooks";
import { AdminErrorState, Card, EmptyState, ExportMessage, LoadingGrid, Note, PageHeader, Pagination } from "../ui";

type RankingKey = keyof EffectListResponse["rankings"];

const RANKING_TABS: { id: RankingKey; label: LText }[] = [
  { id: "most_used", label: { zh: "使用最多", en: "Most used" } },
  { id: "most_web", label: { zh: "网页复制最多", en: "Most web copies" } },
  { id: "most_mcp", label: { zh: "MCP 获取最多", en: "Most MCP fetches" } },
  { id: "most_viewed", label: { zh: "浏览最多", en: "Most viewed" } },
  { id: "most_favorited", label: { zh: "收藏最多", en: "Most favorited" } },
  { id: "most_liked", label: { zh: "点赞最多", en: "Most liked" } },
  { id: "highest_conversion", label: { zh: "使用转化率最高", en: "Highest conversion" } },
  { id: "fastest_growth", label: { zh: "最近增长最快", en: "Fastest recent growth" } },
  { id: "high_views_low_usage", label: { zh: "高浏览低使用", en: "High views, low usage" } },
  { id: "long_unused", label: { zh: "长时间无人使用", en: "Longest unused" } },
];

type ColumnDef = { key: string; label: LText; sort?: string; numeric?: boolean; sticky?: boolean };

const COLUMNS: ColumnDef[] = [
  { key: "effect", label: { zh: "组件名称 / slug", en: "Effect / slug" }, sticky: true },
  { key: "group", label: { zh: "分类", en: "Category" } },
  { key: "detailPv", label: { zh: "详情页浏览", en: "Detail PV" }, sort: "detailPv", numeric: true },
  { key: "detailUv", label: { zh: "详情页访客", en: "Detail UV" }, sort: "detailUv", numeric: true },
  { key: "webRaw", label: { zh: "网页复制原始", en: "Web raw" }, sort: "webRaw", numeric: true },
  { key: "webEffective", label: { zh: "网页复制有效", en: "Web effective" }, sort: "webEffective", numeric: true },
  { key: "mcpRaw", label: { zh: "MCP 原始", en: "MCP raw" }, sort: "mcpRaw", numeric: true },
  { key: "mcpEffective", label: { zh: "MCP 有效", en: "MCP effective" }, sort: "mcpEffective", numeric: true },
  { key: "totalRaw", label: { zh: "总原始使用", en: "Total raw" }, sort: "totalRaw", numeric: true },
  { key: "totalEffective", label: { zh: "总有效使用", en: "Total effective" }, sort: "totalEffective", numeric: true },
  { key: "repeats", label: { zh: "重复次数", en: "Repeats" }, sort: "repeats", numeric: true },
  { key: "favorites", label: { zh: "收藏", en: "Favorites" }, sort: "favorites", numeric: true },
  { key: "likes", label: { zh: "点赞", en: "Likes" }, sort: "likes", numeric: true },
  { key: "webConversion", label: { zh: "网页使用转化率", en: "Web conversion" }, sort: "webConversion", numeric: true },
  { key: "lastUsedAt", label: { zh: "最近使用时间", en: "Last used" }, sort: "lastUsedAt" },
];

const SORT_KEYS = new Set(COLUMNS.map((column) => column.sort).filter(Boolean) as string[]);
const PAGE_SIZES = [10, 20, 50, 100];
const COLUMN_STORAGE_KEY = "fc-admin-effect-columns";

function fmtRankingValue(type: RankingKey, raw: RankingItem["value"], locale: "zh" | "en"): string {
  if (raw === null || raw === undefined) return L(locale, "暂无", "None");
  if (type === "long_unused") return fmtDateTime(String(raw));
  if (type === "highest_conversion") return fmtRatio(Number(raw));
  if (type === "fastest_growth") return "+" + fmtNum(Number(raw));
  return fmtNum(Number(raw));
}

export function EffectsView() {
  const { locale } = useLocale();
  const filter = useRangeFilter();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const spString = searchParams.toString();

  const qParam = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(qParam);
  const debouncedQuery = useDebouncedValue(query, 300);
  const [rankingTab, setRankingTab] = useState<RankingKey>("most_used");
  const [visibleColumns, setVisibleColumns] = useState<string[]>(COLUMNS.map((column) => column.key));

  const groupParam = searchParams.get("group") ?? "all";
  const group = groupParam === "all" || adminGroupOptions.some((item) => item.id === groupParam) ? groupParam : "all";
  const sourceParam = searchParams.get("source");
  const source = sourceParam === "web" || sourceParam === "mcp" ? sourceParam : "all";
  const sortParam = searchParams.get("sort") ?? "totalEffective";
  const sort = SORT_KEYS.has(sortParam) ? sortParam : "totalEffective";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const sizeRaw = Number(searchParams.get("pageSize") ?? "20");
  const pageSize = PAGE_SIZES.includes(sizeRaw) ? sizeRaw : 20;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COLUMN_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const allowed = new Set(COLUMNS.map((column) => column.key));
          const kept = parsed.filter((key): key is string => typeof key === "string" && allowed.has(key));
          if (kept.length > 0) setVisibleColumns(Array.from(new Set(["effect", ...kept])));
        }
      }
    } catch { /* ignore */ }
  }, []);

  function setParams(patch: Record<string, string | number | null>) {
    const next = new URLSearchParams(spString);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    const qs = next.toString();
    router.replace(pathname + (qs ? "?" + qs : ""), { scroll: false });
  }

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed !== qParam) setParams({ q: trimmed || null, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  function toggleColumn(key: string) {
    setVisibleColumns((current) => {
      const next = current.includes(key) ? current.filter((item) => item !== key) : [...current, key];
      const safe = next.length > 0 ? Array.from(new Set(["effect", ...next])) : ["effect"];
      try { window.localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(safe)); } catch { /* ignore */ }
      return safe;
    });
  }

  const columns = COLUMNS.filter((column) => visibleColumns.includes(column.key));

  const searchSlugs = useMemo(() => {
    const term = debouncedQuery.trim().toLowerCase();
    const hasFilter = term.length > 0 || group !== "all";
    if (!hasFilter) return undefined;
    const matches = adminEffects.filter((effect) => {
      if (group !== "all" && effect.group !== group) return false;
      if (!term) return true;
      return effect.slug.includes(term) || effect.name.zh.toLowerCase().includes(term) || effect.name.en.toLowerCase().includes(term) || effect.tagline.zh.toLowerCase().includes(term) || effect.tagline.en.toLowerCase().includes(term);
    });
    return matches.length > 0 ? matches.map((effect) => effect.slug).join(",") : "none";
  }, [debouncedQuery, group]);

  const params = {
    ...filter.params,
    source,
    sort,
    order,
    page,
    pageSize,
    slugs: searchSlugs,
  };
  const effects = useAdminQuery<EffectListResponse>("effects", params);
  const exporter = useCsvExport("effects");

  function changeSort(column: ColumnDef) {
    if (!column.sort) return;
    const nextOrder = sort === column.sort ? (order === "desc" ? "asc" : "desc") : "desc";
    setParams({ sort: column.sort, order: nextOrder, page: null });
  }

  function resetFilters() {
    setQuery("");
    setParams({ q: null, group: null, source: null, sort: null, order: null, page: null, pageSize: null });
  }

  function exportCsv() {
    void exporter.run(
      {
        ...filter.params,
        source,
        sort,
        order,
        slugs: searchSlugs,
        locale,
      },
      (result) =>
        result.truncated
          ? L(locale, "已导出前 " + fmtNum(result.count) + " 条，共 " + fmtNum(result.total) + " 条，超出导出上限", "Exported " + fmtNum(result.count) + " of " + fmtNum(result.total) + " rows; export limit reached")
          : L(locale, "已导出 " + fmtNum(result.count) + " 条组件统计", "Exported " + fmtNum(result.count) + " effect rows"),
      L(locale, "导出失败", "Export failed"),
    );
  }

  const data = effects.data;
  const rankingItems = data ? data.rankings[rankingTab] ?? [] : [];
  const hasActiveFilter = qParam !== "" || group !== "all" || source !== "all";

  return (
    <>
      <PageHeader
        title={L(locale, "组件分析", "Effects")}
        description={
          L(locale, "自动读取当前线上注册表的全部已发布组件；日期、来源与筛选条件保存在地址栏。", "All published effects come from the live registry. Date, source, and filters stay in the URL.")
          + (data?.trackingStartAt ? " · " + L(locale, "明细开始于 ", "Details since ") + fmtDateTime(data.trackingStartAt) : "")
        }
      >
        <ExportMessage message={exporter.message} />
        <button type="button" className="fc-btn fc-btn-primary" onClick={exportCsv} disabled={exporter.exporting}>
          {exporter.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出 CSV", "Export CSV")}
        </button>
      </PageHeader>

      <Card title={L(locale, "快捷排行", "Quick rankings")} subtitle={L(locale, "排行基于所选日期范围与来源，不受下方搜索和分类筛选影响", "Rankings use the selected date range and source, independent of the search and category filters below")}>
        <div className="fc-seg" style={{ marginBottom: 12 }} role="group" aria-label={L(locale, "排行类型", "Ranking type")}>
          {RANKING_TABS.map((tab) => (
            <button key={tab.id} type="button" className="fc-seg-btn" aria-pressed={rankingTab === tab.id} onClick={() => setRankingTab(tab.id)}>
              {pick(locale, tab.label)}
            </button>
          ))}
        </div>
        {!data ? (
          effects.error ? <EmptyState>{L(locale, "排行暂时无法加载", "Rankings are unavailable")}</EmptyState> : <div className="fc-skeleton" style={{ height: 96 }} />
        ) : rankingItems.length === 0 ? (
          <EmptyState>
            {rankingTab === "highest_conversion" || rankingTab === "high_views_low_usage"
              ? L(locale, "暂无符合条件的组件。转化率排行要求详情页独立访客不少于 " + data.minima.conversionVisitors + " 位。", "No effects qualify yet. Conversion rankings need at least " + data.minima.conversionVisitors + " detail-page visitors.")
              : rankingTab === "fastest_growth"
                ? L(locale, "最近 7 天相比前 7 天没有正增长的有效使用", "No effect grew in effective usage over the latest 7 days versus the prior 7 days")
                : L(locale, "所选范围内暂无排行数据", "No ranking data in this range")}
          </EmptyState>
        ) : (
          <ol className="fc-rank-list">
            {rankingItems.map((item, index) => (
              <li key={item.slug}>
                <Link href={filter.href("/admin/effects/" + item.slug)} className="fc-rank-item">
                  <span className="fc-rank-no">{String(index + 1).padStart(2, "0")}</span>
                  <span className="fc-rank-name">{adminEffectName(item.slug, locale)}</span>
                  <span className="fc-rank-value">{fmtRankingValue(rankingTab, item.value, locale)}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
        <details className="fc-details">
          <summary>{L(locale, "排行计算方法", "How rankings work")}</summary>
          <Note>
            {L(locale, "有效使用 = 网页复制有效次数 + MCP 获取有效次数。转化率 = 详情页有效网页复制 / 详情页独立访客，至少 " + (data?.minima.conversionVisitors ?? 10) + " 位访客才参与排行。高浏览低使用只统计有复制行为的组件，且转化率低于 50%。长时间无人使用按最近使用时间从早到晚排列。", "Effective usage = effective web copies + effective MCP fetches. Conversion = effective web copies on the detail page / detail-page unique visitors, with a minimum of " + (data?.minima.conversionVisitors ?? 10) + " visitors. High views, low usage only includes effects with copies and conversion below 50%. Longest unused sorts by oldest last-use time first.")}
          </Note>
        </details>
      </Card>

      <Card
        title={L(locale, "组件统计表", "Effect statistics")}
        subtitle={data ? L(locale, data.range.from + " ~ " + data.range.to + " · 共 " + fmtNum(data.total) + " 个组件", data.range.from + " ~ " + data.range.to + " · " + fmtNum(data.total) + " effects") : undefined}
        action={
          <details className="fc-col-picker">
            <summary className="fc-btn fc-btn-sm">{L(locale, "显示列", "Columns")}</summary>
            <div className="fc-col-picker-pop">
              {COLUMNS.map((column) => (
                <label key={column.key} className="fc-col-check">
                  <input type="checkbox" checked={visibleColumns.includes(column.key)} disabled={column.key === "effect"} onChange={() => toggleColumn(column.key)} />
                  <span>{pick(locale, column.label)}</span>
                </label>
              ))}
            </div>
          </details>
        }
      >
        <div className="fc-filters" style={{ marginBottom: 12 }}>
          <label className="fc-field fc-search">
            <span>{L(locale, "搜索名称或 slug", "Search name or slug")}</span>
            <input type="search" className="fc-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={L(locale, "例如 magnetic 或 磁吸", "e.g. magnetic or button")} />
          </label>
          <label className="fc-field fc-filter-w-md">
            <span>{L(locale, "分类", "Category")}</span>
            <select className="fc-select" value={group} onChange={(event) => setParams({ group: event.target.value === "all" ? null : event.target.value, page: null })}>
              <option value="all">{L(locale, "全部分类", "All categories")}</option>
              {adminGroupOptions.map((item) => <option key={item.id} value={item.id}>{pick(locale, item.label)}</option>)}
            </select>
          </label>
          <label className="fc-field fc-filter-w-md">
            <span>{L(locale, "来源", "Source")}</span>
            <select className="fc-select" value={source} onChange={(event) => setParams({ source: event.target.value === "all" ? null : event.target.value, page: null })}>
              <option value="all">{pick(locale, SOURCE_LABELS.all)}</option>
              <option value="web">{pick(locale, SOURCE_LABELS.web)}</option>
              <option value="mcp">{pick(locale, SOURCE_LABELS.mcp)}</option>
            </select>
          </label>
          <label className="fc-field fc-filter-w-sm">
            <span>{L(locale, "每页", "Per page")}</span>
            <select className="fc-select" value={pageSize} onChange={(event) => setParams({ pageSize: Number(event.target.value) === 20 ? null : event.target.value, page: null })}>
              {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <button type="button" className="fc-btn" onClick={resetFilters} disabled={!hasActiveFilter && sort === "totalEffective" && order === "desc" && page === 1}>
            {L(locale, "清空筛选", "Clear filters")}
          </button>
        </div>
        {data?.legacyNote ? <div className="fc-note-box" style={{ marginBottom: 10 }}>{L(locale, "全部时间范围包含历史汇总数据。历史汇总没有逐次发生时间与地区，对应明细显示为未采集。", "The all-time range includes legacy aggregates. Legacy totals have no per-event time or region, so those details stay uncollected.")}</div> : null}

        {effects.error && !data ? (
          <AdminErrorState error={effects.error} onRetry={effects.reload} locale={locale} />
        ) : !data ? (
          <LoadingGrid cards={4} rows={2} locale={locale} />
        ) : (
          <>
            <div className="fc-table-wrap fc-table-tall">
              <table className="fc-table">
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th
                        key={column.key}
                        className={(column.sticky ? "fc-col-sticky" : "") + (column.numeric ? " fc-num" : "")}
                        aria-sort={column.sort && sort === column.sort ? (order === "asc" ? "ascending" : "descending") : undefined}
                      >
                        {column.sort ? (
                          <button type="button" className="fc-th-sort" onClick={() => changeSort(column)} title={L(locale, "点击排序", "Sort by this column")}>
                            {pick(locale, column.label)}
                            <span className="fc-th-arrow" aria-hidden="true">{sort === column.sort ? (order === "asc" ? "▲" : "▼") : "↕"}</span>
                          </button>
                        ) : pick(locale, column.label)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length}>
                        <EmptyState>{hasActiveFilter ? L(locale, "没有符合筛选条件的组件，试试清空筛选。", "No effects match these filters. Try clearing them.") : L(locale, "暂无组件数据", "No effect data")}</EmptyState>
                      </td>
                    </tr>
                  ) : data.rows.map((row) => <EffectRowView href={filter.href("/admin/effects/" + row.slug)} key={row.slug} row={row} columns={columns} locale={locale} />)}
                </tbody>
              </table>
              <div className="fc-table-foot">
                <Pagination page={data.page} pageSize={data.pageSize} total={data.total} totalPages={Math.max(1, Math.ceil(data.total / data.pageSize))} onChange={(nextPage) => setParams({ page: nextPage <= 1 ? null : nextPage })} locale={locale} unit={L(locale, "个组件", "effects")} />
              </div>
            </div>
            <div className="fc-details">
              <Note>
                {L(locale, "转化率 = 有效网页复制次数 / 详情页独立访客。重复次数只统计有可靠身份、在 5 分钟去重窗口内排除的事件，缺少身份的记录只计入原始次数。", "Conversion = effective web copies / detail-page unique visitors. Repeats count only events excluded within the 5-minute dedupe window with a reliable identity; events missing an identity count toward raw usage only.")}
              </Note>
            </div>
          </>
        )}
      </Card>
    </>
  );
}

function EffectRowView({ row, columns, locale, href }: { href: string; row: EffectRow; columns: ColumnDef[]; locale: "zh" | "en" }) {
  const meta = adminEffectBySlug[row.slug];
  const group = meta ? meta.group : "";
  const groupLabel = adminGroupOptions.find((item) => item.id === group);
  return (
    <tr>
      {columns.map((column) => {
        switch (column.key) {
          case "effect":
            return (
              <td key={column.key} className="fc-col-sticky">
                <div className="fc-cell-main">
                  <Link className="fc-link" href={href}>{adminEffectName(row.slug, locale)}</Link>
                  <span className="fc-mono">{row.slug}</span>
                </div>
              </td>
            );
          case "group":
            return <td key={column.key}>{groupLabel ? pick(locale, groupLabel.label) : group}</td>;
          case "detailPv": return <td key={column.key} className="fc-num">{fmtNum(row.detailPv)}</td>;
          case "detailUv": return <td key={column.key} className="fc-num">{fmtNum(row.detailUv)}</td>;
          case "webRaw": return <td key={column.key} className="fc-num">{fmtNum(row.webRaw)}</td>;
          case "webEffective": return <td key={column.key} className="fc-num">{fmtNum(row.webEffective)}</td>;
          case "mcpRaw": return <td key={column.key} className="fc-num">{fmtNum(row.mcpRaw)}</td>;
          case "mcpEffective": return <td key={column.key} className="fc-num">{fmtNum(row.mcpEffective)}</td>;
          case "totalRaw": return <td key={column.key} className="fc-num">{fmtNum(row.totalRaw)}</td>;
          case "totalEffective": return <td key={column.key} className="fc-num"><strong>{fmtNum(row.totalEffective)}</strong></td>;
          case "repeats": return <td key={column.key} className="fc-num">{fmtNum(row.repeats)}</td>;
          case "favorites": return <td key={column.key} className="fc-num">{fmtNum(row.favorites)}</td>;
          case "likes": return <td key={column.key} className="fc-num">{fmtNum(row.likes)}</td>;
          case "webConversion": return <td key={column.key} className="fc-num" title={row.detailUv < 10 ? L(locale, "样本不足 10 位访客，仅供参考", "Fewer than 10 visitors, for reference only") : undefined}>{fmtRatio(row.webConversion)}</td>;
          case "lastUsedAt": return <td key={column.key} className="fc-mono">{row.lastUsedAt ? fmtDateTime(row.lastUsedAt) : L(locale, "暂无", "None")}</td>;
          default: return <td key={column.key} />;
        }
      })}
    </tr>
  );
}

function unusedStackLabels(locale: "zh" | "en") {
  return labelFor(STACK_LABELS, "auto", locale);
}
