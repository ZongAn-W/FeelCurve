"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/providers/Providers";
import { adminEffectName } from "@/lib/admin-effects";
import { fmtDateTime, fmtDuration, fmtNum, fmtRatio } from "@/lib/admin-format";
import {
  BROWSER_LABELS, CHANNEL_LABELS, DEVICE_LABELS, L, labelFor, LANG_LABELS, PAGE_NAME_LABELS, PAGE_TYPE_LABELS, STACK_LABELS, SURFACE_LABELS, VARIANT_LABELS, countryDisplay, pageDisplayName,
} from "@/lib/admin-i18n";
import type { PageDetailResponse, PageListResponse, PageRow, RecentUsage } from "@/lib/admin-types";
import { BarList, LineChart } from "../Charts";
import { useAdminQuery, useCsvExport, useRangeFilter } from "../hooks";
import { AdminErrorState, Card, DedupBadge, EmptyState, ExportMessage, KpiCard, LoadingGrid, Note, PageHeader, Pagination } from "../ui";

const PAGE_TYPES = ["home", "effects_list", "effect", "mcp_setup", "favorites", "login", "register", "privacy", "not_found", "page"];
const PAGE_SIZES = [25, 50, 100];
const SORTS = ["path", "pv", "uv", "sessions", "viewsPerVisitor", "avgEngagedMs", "bounceRate", "entries", "exits", "webCopies", "conversion", "lastVisitAt"] as const;
type SortKey = (typeof SORTS)[number];

const DEFINITION_LABELS: Record<string, { zh: string; en: string }> = {
  pv: { zh: "浏览量 PV", en: "Page views" },
  uv: { zh: "独立访客 UV", en: "Unique visitors" },
  sessions: { zh: "访问会话", en: "Sessions" },
  viewsPerVisitor: { zh: "人均浏览次数", en: "Views per visitor" },
  avgEngagedMs: { zh: "平均有效停留", en: "Average engaged time" },
  bounceRate: { zh: "跳出率", en: "Bounce rate" },
  entries: { zh: "入口访问", en: "Entrances" },
  exits: { zh: "退出访问", en: "Exits" },
  webCopies: { zh: "网页提示词复制", en: "Web prompt copies" },
  conversion: { zh: "人均复制次数", en: "Copies per visitor" },
};
const DEFINITION_TEXT: Record<string, { zh: string; en: string }> = {
  pv: {
    zh: "页面首次加载、刷新、客户端路由切换、前进或后退时各计一次。仅修改查询字符串或参数不计入。",
    en: "Page views recorded on initial load, refresh, client-side navigation, back, and forward. Query string changes and parameter changes are not page views.",
  },
  uv: {
    zh: "所选日期范围内浏览过该页面、至少有一次页面浏览的匿名访客标记数。范围 UV 在整段范围内去重，不将每日 UV 相加。",
    en: "Distinct anonymous visitor markers with at least one page view of the page in the selected date range. Range UV is counted across the whole range, never summed from daily UV.",
  },
  sessions: {
    zh: "所选范围内浏览过该页面的 30 分钟活跃会话数。",
    en: "Distinct 30-minute activity sessions that viewed the page in the selected range.",
  },
  viewsPerVisitor: {
    zh: "页面浏览量除以独立访客数，保留两位小数。",
    en: "Page views divided by unique visitors, shown to two decimals.",
  },
  avgEngagedMs: {
    zh: "通过心跳和页面可见性事件上报的前台停留时间，按页面浏览量取平均，单次心跳有时间上限。",
    en: "Foreground time reported by heartbeat and visibility events, averaged per page view. Each heartbeat is capped.",
  },
  bounceRate: {
    zh: "从该页面进入且只浏览了这一页的会话数，除以从该页面进入的会话数。",
    en: "Sessions that entered on this page with exactly one page view divided by sessions that entered on this page.",
  },
  entries: {
    zh: "访问会话的第一页落在该页面的会话次数。",
    en: "Sessions whose first page view in the visit was this page.",
  },
  exits: {
    zh: "该页面是访问会话中最后一次浏览的会话次数。",
    en: "Sessions where this page was the last page viewed in the visit.",
  },
  webCopies: {
    zh: "归属于该页面的网页提示词复制事件。组件详情页使用该组件的全部网页复制，首页使用工作台（hero）入口的复制，其他页面不显示数据。",
    en: "Web prompt copies attributed to the page. Effect pages use all web copies of that effect, the home page uses workbench (hero) copies, and other pages show no data.",
  },
  conversion: {
    zh: "归属于该页面的网页原始复制次数除以页面独立访客数，包含重复复制。首页和组件详情页至少有 10 位访客时才显示。",
    en: "Raw web copies attributed to this page, including repeats, divided by unique visitors. Shown for the home page and effect pages with at least 10 visitors.",
  },
};
const DEFINITION_ORDER = ["pv", "uv", "sessions", "viewsPerVisitor", "avgEngagedMs", "bounceRate", "entries", "exits", "webCopies", "conversion"];

export function PagesView() {
  const { locale } = useLocale();
  const filter = useRangeFilter();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const spString = searchParams.toString();

  const q = (searchParams.get("q") ?? "").slice(0, 180);
  const pageTypeRaw = searchParams.get("pageType") ?? "";
  const pageType = PAGE_TYPES.includes(pageTypeRaw) ? pageTypeRaw : "";
  const sortRaw = searchParams.get("sort") ?? "";
  const sort: SortKey | "" = (SORTS as readonly string[]).includes(sortRaw) ? (sortRaw as SortKey) : "";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const pageSizeRaw = Number.parseInt(searchParams.get("pageSize") ?? "25", 10);
  const pageSize = PAGE_SIZES.includes(pageSizeRaw) ? pageSizeRaw : 25;
  const selectedPath = searchParams.get("path") ?? "";

  function setParams(patch: Record<string, string | number | null>) {
    const next = new URLSearchParams(spString);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    const qs = next.toString();
    router.replace(pathname + (qs ? "?" + qs : ""), { scroll: false });
  }

  const listParams = { ...filter.params, q: q || undefined, pageType: pageType || undefined, sort: sort || undefined, order: sort ? order : undefined, page, pageSize };
  const list = useAdminQuery<PageListResponse>("pages", listParams);
  const detail = useAdminQuery<PageDetailResponse>(selectedPath ? "pages/detail" : null, selectedPath ? { ...filter.params, path: selectedPath } : undefined);
  const csv = useCsvExport("pages");

  function sortBy(key: SortKey) {
    if (sort === key) {
      if (order === "desc") setParams({ sort: key, order: "asc", page: null });
      else setParams({ sort: null, order: null, page: null });
    } else {
      setParams({ sort: key, order: "desc", page: null });
    }
  }

  function sortMark(key: SortKey) {
    if (sort !== key) return "↕";
    return order === "asc" ? "↑" : "↓";
  }

  function exportCsv() {
    void csv.run(
      { ...filter.params, q: q || undefined, pageType: pageType || undefined, sort: sort || undefined, order: sort ? order : undefined, locale },
      (result) => L(locale, "已导出 " + result.count + " 行页面数据。", "Exported " + result.count + " page rows."),
      L(locale, "导出失败", "Export failed"),
    );
  }

  function openDetail(path: string) {
    setParams({ path: path === selectedPath ? null : path });
  }

  const rows = list.data?.rows ?? [];
  const sortedCols: { key: SortKey; label: string; num?: boolean }[] = [
    { key: "path", label: L(locale, "页面", "Page") },
    { key: "pv", label: "PV", num: true },
    { key: "uv", label: "UV", num: true },
    { key: "sessions", label: L(locale, "会话", "Sessions"), num: true },
    { key: "viewsPerVisitor", label: L(locale, "人均浏览", "Views / visitor"), num: true },
    { key: "avgEngagedMs", label: L(locale, "平均停留", "Avg. engaged"), num: true },
    { key: "bounceRate", label: L(locale, "跳出率", "Bounce rate"), num: true },
    { key: "entries", label: L(locale, "入口", "Entries"), num: true },
    { key: "exits", label: L(locale, "退出", "Exits"), num: true },
    { key: "webCopies", label: L(locale, "网页复制", "Web copies"), num: true },
    { key: "conversion", label: L(locale, "人均复制", "Copies / visitor"), num: true },
    { key: "lastVisitAt", label: L(locale, "最近访问", "Last visit"), num: true },
  ];

  function rowName(row: PageRow): string {
    const name = row.effectSlug ? adminEffectName(row.effectSlug, locale) : undefined;
    const label = pageDisplayName(row.path, row.pageType, name, locale);
    return label === row.path ? row.path : label;
  }

  return (
    <>
      <PageHeader
        title={L(locale, "页面分析", "Pages")}
        description={L(locale, "查看浏览量、独立访客、会话、有效停留、跳出率与人均复制次数。", "Review page views, unique visitors, sessions, engaged time, bounce rate, and copies per visitor.")}
      >
        <button type="button" className="fc-btn" onClick={exportCsv} disabled={csv.exporting}>
          {csv.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出 CSV", "Export CSV")}
        </button>
      </PageHeader>
      <ExportMessage message={csv.message} />
      <div className="fc-content">
        {selectedPath && (
          <Card
            title={detail.data?.path === selectedPath ? rowName(detail.data.row) + " · " + L(locale, "页面详情", "Page detail") : L(locale, "页面详情", "Page detail")}
            subtitle={detail.data?.path === selectedPath ? selectedPath + " · " + labelFor(PAGE_TYPE_LABELS, detail.data.row.pageType, locale) : selectedPath}
            action={<button type="button" className="fc-btn fc-btn-ghost" onClick={() => setParams({ path: null })}>{L(locale, "关闭详情", "Close detail")}</button>}
          >
            {detail.data?.path === selectedPath ? (
              <PageDetailPanel data={detail.data} refreshing={detail.refreshing} error={detail.error} locale={locale} />
            ) : detail.error?.code === "PAGE_NOT_FOUND" ? (
              <div role="status">
                <Note>{L(locale, "所选日期内没有这个页面的访问记录。请选择其他日期或重试。", "No visits to this page in the selected period. Choose another date range or try again.")}</Note>
                <button type="button" className="fc-btn" onClick={detail.reload}>{L(locale, "重试", "Retry")}</button>
              </div>
            ) : detail.error ? <AdminErrorState error={detail.error} onRetry={detail.reload} locale={locale} /> : (
              <LoadingGrid cards={3} rows={1} locale={locale} />
            )}
          </Card>
        )}
        <Card
          title={L(locale, "页面列表", "Page list")}
          subtitle={L(locale, "点击页面名称查看每日趋势、来源、地区、设备与常见跳转。", "Select a page to see daily trends, sources, regions, devices, and common transitions.")}
          action={
            <div className="fc-toolbar">
              <input
                key={q}
                type="search"
                className="fc-input"
                placeholder={L(locale, "搜索页面路径，如 /effects/", "Search path, e.g. /effects/")}
                defaultValue={q}
                maxLength={180}
                aria-label={L(locale, "搜索页面路径", "Search page path")}
                onKeyDown={(event) => {
                  if (event.key === "Enter") setParams({ q: (event.currentTarget.value ?? "").trim() || null, page: null });
                }}
                onBlur={(event) => {
                  const value = (event.currentTarget.value ?? "").trim();
                  if (value !== q) setParams({ q: value || null, page: null });
                }}
              />
              <select className="fc-select" value={pageType} aria-label={L(locale, "页面类型", "Page type")} onChange={(event) => setParams({ pageType: event.target.value || null, page: null })}>
                <option value="">{L(locale, "全部类型", "All types")}</option>
                {PAGE_TYPES.map((type) => (
                  <option key={type} value={type}>{labelFor(PAGE_TYPE_LABELS, type, locale)}</option>
                ))}
              </select>
              <select className="fc-select" value={pageSize} aria-label={L(locale, "每页数量", "Rows per page")} onChange={(event) => setParams({ pageSize: event.target.value === "25" ? null : event.target.value, page: null })}>
                {PAGE_SIZES.map((size) => <option key={size} value={size}>{size} / {L(locale, "页", "page")}</option>)}
              </select>
              {(q || pageType || sort) ? (
                <button type="button" className="fc-btn fc-btn-ghost" onClick={() => setParams({ q: null, pageType: null, sort: null, order: null, page: null })}>{L(locale, "清空筛选", "Clear filters")}</button>
              ) : null}
            </div>
          }
        >
          {list.loading && !list.data ? <LoadingGrid cards={1} rows={6} locale={locale} /> : list.error && !list.data ? (
            <AdminErrorState error={list.error} onRetry={list.reload} locale={locale} />
          ) : rows.length === 0 ? (
            <EmptyState>{L(locale, "当前时间范围内还没有页面访问明细。访问统计上线前的时间段显示为未采集。", "No page view details in this range yet. Periods before page tracking started are shown as uncollected.")}</EmptyState>
          ) : (
            <>
              <div className="fc-table-wrap fc-table-tall">
                <table className="fc-table">
                  <thead>
                    <tr>
                      {sortedCols.map((col) => (
                        <th key={col.key} className={col.num ? "fc-num" : undefined} scope="col" aria-sort={sort === col.key ? (order === "asc" ? "ascending" : "descending") : "none"}>
                          <button type="button" className="fc-sort" onClick={() => sortBy(col.key)} title={L(locale, "点击排序", "Sort by this column")}>
                            {col.label} <span aria-hidden="true">{sortMark(col.key)}</span>
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.path} className={selectedPath === row.path ? "fc-row-selected" : undefined}>
                        <td className="fc-cell-main">
                          <button type="button" className="fc-linkbtn" onClick={() => openDetail(row.path)} title={row.path}>
                            {rowName(row)}
                          </button>
                          <div className="fc-sub">{row.path}</div>
                        </td>
                        <td className="fc-num">{fmtNum(row.pv)}</td>
                        <td className="fc-num">{fmtNum(row.uv)}</td>
                        <td className="fc-num">{fmtNum(row.sessions)}</td>
                        <td className="fc-num">{row.viewsPerVisitor === null ? "–" : row.viewsPerVisitor.toFixed(2)}</td>
                        <td className="fc-num">{row.avgEngagedMs === null ? "–" : fmtDuration(row.avgEngagedMs, locale)}</td>
                        <td className="fc-num">{fmtRatio(row.bounceRate)}</td>
                        <td className="fc-num">{fmtNum(row.entries)}</td>
                        <td className="fc-num">{fmtNum(row.exits)}</td>
                        <td className="fc-num">{row.webCopies === null ? "–" : fmtNum(row.webCopies)}</td>
                        <td className="fc-num">{row.conversion?.toFixed(2) ?? (row.webCopies === null ? "–" : L(locale, "访客不足 10 人", "Under 10 visitors"))}</td>
                        <td className="fc-num">{fmtDateTime(row.lastVisitAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="fc-table-foot">
                <span className="fc-muted">
                  {L(locale, "共 " + list.data?.total + " 个页面", list.data?.total + " pages")} · {L(locale, "明细自 ", "Details since ")} {fmtDateTime(list.data?.pageViewDetailStartAt)}
                </span>
                <Pagination page={page} pageSize={pageSize} total={list.data?.total ?? 0} totalPages={Math.max(1, Math.ceil((list.data?.total ?? 0) / pageSize))} onChange={(next) => setParams({ page: next <= 1 ? null : next })} locale={locale} unit={L(locale, "个页面", "pages")} />
              </div>
            </>
          )}
        </Card>
        <Card title={L(locale, "统计口径", "Metric definitions")}>
          <dl className="fc-defs">
            {list.data ? DEFINITION_ORDER.map((key) => (
              <div key={key}><dt>{DEFINITION_LABELS[key][locale]}</dt><dd>{DEFINITION_TEXT[key][locale]}</dd></div>
            )) : [
              { k: "pv", v: L(locale, "页面首次加载、刷新、客户端路由切换、前进与后退各计一次。仅修改参数、技术栈或查询字符串不计入。", "Counted on initial load, refresh, client-side navigation, back, and forward. Parameter, stack, or query string changes are not page views.") },
              { k: "uv", v: L(locale, "以匿名浏览器访客标记去重；所选日期范围内的 UV 在整段范围内去重，不由每日 UV 相加。", "Distinct anonymous browser visitor markers across the whole selected range, never summed from daily UV.") },
              { k: "sessions", v: L(locale, "30 分钟无活动后开始新会话。", "A new session starts after 30 minutes without activity.") },
            ].map((item) => <div key={item.k}><dt>{DEFINITION_LABELS[item.k] ? (locale === "zh" ? DEFINITION_LABELS[item.k].zh : DEFINITION_LABELS[item.k].en) : item.k}</dt><dd>{item.v}</dd></div>)}
          </dl>
        </Card>
      </div>
    </>
  );
}

function PageDetailPanel({ data, refreshing, error, locale }: { data: PageDetailResponse; refreshing: boolean; error: ReturnType<typeof useAdminQuery>["error"]; locale: "zh" | "en" }) {
  const row = data.row;
  const { range, relatedUsage } = data;
  function pageName(pathKey: string): string {
    if (pathKey === "direct") return L(locale, "直接进入（无上一页）", "Direct (no previous page)");
    if (pathKey === "unknown") return L(locale, "未知", "Unknown");
    if (PAGE_NAME_LABELS[pathKey]) return PAGE_NAME_LABELS[pathKey][locale];
    return pathKey;
  }
  const usageLink = (() => {
    const params = new URLSearchParams({ range: range.preset, source: "web" });
    if (range.preset === "custom") { params.set("from", range.from); params.set("to", range.to); }
    if (relatedUsage?.scope === "effect" && relatedUsage.slug) params.set("slug", relatedUsage.slug);
    else if (relatedUsage?.scope === "hero") params.set("surface", "hero");
    return "/admin/usage?" + params.toString();
  })();
  return (
    <>
      {error ? <Note>{L(locale, "刷新页面详情失败，显示的是上一次成功的数据。", "Refreshing page detail failed. Showing the last successful data.")}</Note> : null}
      <div className={"fc-grid-kpi" + (refreshing ? " fc-refreshing" : "") }>
        <KpiCard label="PV" value={fmtNum(row.pv)} hint={L(locale, "所选时间范围", "Selected range")} locale={locale} />
        <KpiCard label="UV" value={fmtNum(row.uv)} hint={L(locale, "范围内整体去重", "Distinct across the range")} locale={locale} />
        <KpiCard label={L(locale, "会话数", "Sessions")} value={fmtNum(row.sessions)} hint={L(locale, "30 分钟会话", "30-minute sessions")} locale={locale} />
        <KpiCard label={L(locale, "平均有效停留", "Avg. engaged time")} value={row.avgEngagedMs === null ? "–" : fmtDuration(row.avgEngagedMs, locale)} hint={L(locale, "基于页面可见心跳", "From visible-page heartbeats")} locale={locale} />
        <KpiCard label={L(locale, "跳出率", "Bounce rate")} value={fmtRatio(row.bounceRate)} hint={L(locale, "单页会话 / 入口会话", "Single-page sessions / entrances")} locale={locale} />
        <KpiCard
          label={L(locale, "人均复制次数", "Copies per visitor")}
          value={row.conversion?.toFixed(2) ?? "–"}
          hint={row.webCopies === null
            ? L(locale, "此页面没有对应网页复制", "No web copies linked to this page")
            : row.conversion === null
              ? L(locale, "访客不足 10 人", "Fewer than 10 visitors")
              : L(locale, "原始复制 " + fmtNum(row.webCopies) + " / 访客 " + fmtNum(row.uv), fmtNum(row.webCopies) + " raw copies / " + fmtNum(row.uv) + " visitors")}
          locale={locale}
        />
      </div>
      <div className="fc-chart-block">
        <h3 className="fc-subtitle">{L(locale, "每日浏览与访客趋势", "Daily views and visitors")}</h3>
        <LineChart
          labels={data.series.map((item) => item.day)}
          series={[
            { key: "pv", label: "PV", color: "var(--ad-blue)", values: data.series.map((item) => item.pv) },
            { key: "uv", label: "UV", color: "var(--ad-purple)", values: data.series.map((item) => item.uv) },
          ]}
          statuses={data.series.map((item) => item.status)}
          emptyLabel={L(locale, "暂无页面访问数据", "No page view data yet")}
          uncollectedLabel={L(locale, "未采集", "Not collected")}
          ariaLabel={L(locale, "每日浏览与访客趋势", "Daily views and visitors chart")}
        />
      </div>
      <div className="fc-two-col">
        <div>
          <h3 className="fc-subtitle">{L(locale, "来源渠道", "Source channels")}</h3>
          <BarList items={data.sources.map((item) => ({ key: item.key, label: labelFor(CHANNEL_LABELS, item.key, locale), value: item.pv, secondary: "UV " + fmtNum(item.uv) }))} emptyLabel={L(locale, "暂无数据", "No data")} ranked />
        </div>
        <div>
          <h3 className="fc-subtitle">{L(locale, "设备分布", "Devices")}</h3>
          <BarList items={data.devices.map((item) => ({ key: item.key, label: labelFor(DEVICE_LABELS, item.key, locale), value: item.pv, secondary: "UV " + fmtNum(item.uv) }))} emptyLabel={L(locale, "暂无数据", "No data")} color="var(--ad-purple)" />
        </div>
        <div>
          <h3 className="fc-subtitle">{L(locale, "浏览器分布", "Browsers")}</h3>
          <BarList items={data.browsers.map((item) => ({ key: item.key, label: labelFor(BROWSER_LABELS, item.key, locale), value: item.pv, secondary: "UV " + fmtNum(item.uv) }))} emptyLabel={L(locale, "暂无数据", "No data")} color="var(--ad-green)" />
        </div>
        <div>
          <h3 className="fc-subtitle">{L(locale, "国家或地区", "Countries and regions")}</h3>
          <BarList items={data.countries.map((item) => ({ key: item.key, label: countryDisplay(item.key, locale), value: item.pv, secondary: "UV " + fmtNum(item.uv) }))} emptyLabel={L(locale, "暂无数据", "No data")} ranked />
        </div>
        <div>
          <h3 className="fc-subtitle">{L(locale, "省份或州", "Provinces or states")}</h3>
          <BarList items={data.regions.map((item) => ({ key: item.country + "|" + item.key, label: item.key === "unknown" ? L(locale, "未知", "Unknown") : item.key + " · " + countryDisplay(item.country, locale), value: item.pv, secondary: "UV " + fmtNum(item.uv) }))} emptyLabel={L(locale, "暂无数据", "No data")} ranked />
        </div>
        <div>
          <h3 className="fc-subtitle">{L(locale, "常见入口页面", "Common entry pages")}</h3>
          <BarList items={data.entryPages.map((item) => ({ key: item.key, label: pageName(item.key), value: item.pv }))} emptyLabel={L(locale, "暂无数据", "No data")} />
        </div>
        <div>
          <h3 className="fc-subtitle">{L(locale, "常见下一跳页面", "Common next pages")}</h3>
          <BarList items={data.nextPages.map((item) => ({ key: item.key, label: pageName(item.key), value: item.pv }))} emptyLabel={L(locale, "暂无数据", "No data")} color="var(--ad-purple)" />
        </div>
      </div>
      {data.relatedUsage ? (
        <div className="fc-related">
          <div className="fc-card-head">
            <div>
              <h3 className="fc-subtitle">{L(locale, "相关网页使用", "Related web usage")}</h3>
              <p className="fc-muted">{data.relatedUsage.scope === "hero" ? L(locale, "首页工作台入口的网页提示词复制", "Web prompt copies from the home workbench") : L(locale, "该组件在所有网页入口的提示词复制", "Prompt copies for this effect across all web pages")}</p>
            </div>
            <Link className="fc-btn fc-btn-ghost" href={usageLink}>{L(locale, "查看使用记录", "View usage records")}</Link>
          </div>
          <div className="fc-mini-metrics">
            <div><span className="fc-muted">{L(locale, "原始复制", "Raw copies")}</span><strong>{fmtNum(data.relatedUsage.raw)}</strong></div>
            <div><span className="fc-muted">{L(locale, "有效复制", "Effective copies")}</span><strong>{fmtNum(data.relatedUsage.effective)}</strong></div>
            {data.relatedUsage.surfaces.map((item) => <div key={item.key}><span className="fc-muted">{labelFor(SURFACE_LABELS, item.key, locale)}</span><strong>{fmtNum(item.raw)}</strong></div>)}
          </div>
          <div className="fc-two-col">
            <div>
              <h4 className="fc-subtitle">{L(locale, "技术栈", "Stacks")}</h4>
              <BarList items={data.relatedUsage.stacks.map((item) => ({ key: item.key, label: labelFor(STACK_LABELS, item.key, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无数据", "No data")} />
            </div>
            <div>
              <h4 className="fc-subtitle">{L(locale, "提示词版本与语言", "Prompt versions and languages")}</h4>
              <BarList items={[...data.relatedUsage.variants.map((item) => ({ key: "variant-" + item.key, label: labelFor(VARIANT_LABELS, item.key, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) })), ...data.relatedUsage.langs.map((item) => ({ key: "lang-" + item.key, label: labelFor(LANG_LABELS, item.key, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))]} emptyLabel={L(locale, "暂无数据", "No data")} color="var(--ad-green)" />
            </div>
          </div>
          {data.relatedUsage.recent.length > 0 ? (
            <div className="fc-table-wrap">
              <table className="fc-table fc-mini-table">
                <thead><tr><th>{L(locale, "时间（北京时间）", "Time (Asia/Shanghai)")}</th><th>{L(locale, "入口", "Entry")}</th><th>{L(locale, "技术栈", "Stack")}</th><th>{L(locale, "版本 / 语言", "Version / language")}</th><th>{L(locale, "状态", "Status")}</th></tr></thead>
                <tbody>
                  {data.relatedUsage.recent.map((item: RecentUsage) => (
                    <tr key={item.id}>
                      <td>{fmtDateTime(item.occurredAt)}</td>
                      <td>{labelFor(SURFACE_LABELS, item.surface ?? "other", locale)}</td>
                      <td>{labelFor(STACK_LABELS, item.stack, locale)}</td>
                      <td>{labelFor(VARIANT_LABELS, item.variant, locale)} / {labelFor(LANG_LABELS, item.lang, locale)}</td>
                      <td><DedupBadge reason={item.dedupReason} locale={locale} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
