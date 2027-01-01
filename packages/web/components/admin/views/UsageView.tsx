"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/providers/Providers";
import {useAdminEffects} from "../useAdminEffects";
import { effectReportHref } from "@/lib/admin-effect-search";
import { fmtDateTime, fmtNum, shortId } from "@/lib/admin-format";
import {
  BROWSER_LABELS, CLIENT_LABELS, DEVICE_LABELS, L, labelFor, LANG_LABELS, OS_LABELS, SOURCE_LABELS,
  STACK_LABELS, SURFACE_LABELS, VARIANT_LABELS, countryDisplay,
} from "@/lib/admin-i18n";
import type { UsageResponse } from "@/lib/admin-types";
import { useAdminQuery, useCsvExport, useDebouncedValue, useRangeFilter } from "../hooks";
import { AdminErrorState, Card, DedupBadge, EmptyState, ExportMessage, LoadingGrid, Note, PageHeader, Pagination } from "../ui";

const PAGE_SIZES = [25, 50, 100];
const SOURCES = ["web", "mcp"];
const CLIENTS = ["codex", "cursor", "claude", "other", "unknown"];
const SURFACES = ["hero", "library_card", "effect_desktop", "effect_mobile", "prompt_panel", "other"];
const STACKS = ["auto", "react", "vanilla", "gsap", "vue"];
const VARIANTS = ["full", "compact", "retrofit"];
const LANGS = ["zh", "en"];

export function UsageView() {
  const { locale } = useLocale();
  const {adminEffects,adminEffectName}=useAdminEffects();
  const filter = useRangeFilter();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const spString = searchParams.toString();

  const countryParam = searchParams.get("country") ?? "";
  const regionParam = searchParams.get("region") ?? "";
  const [countryInput, setCountryInput] = useState(countryParam);
  const [regionInput, setRegionInput] = useState(regionParam);
  const debouncedCountry = useDebouncedValue(countryInput, 350);
  const debouncedRegion = useDebouncedValue(regionInput, 350);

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
    const trimmed = debouncedCountry.trim();
    const normalized = trimmed.toLowerCase() === "unknown" ? "unknown" : trimmed.toUpperCase();
    const valid = normalized === "" || normalized === "unknown" || /^[A-Z]{2}$/.test(normalized);
    if (valid && normalized !== countryParam) setParams({ country: normalized || null, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedCountry]);

  useEffect(() => {
    const trimmed = debouncedRegion.trim();
    if (trimmed !== regionParam) setParams({ region: trimmed || null, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedRegion]);

  const slugParam = searchParams.get("slug") ?? "";
  const slug = adminEffects.some((item) => item.slug === slugParam) ? slugParam : "";
  const sourceParam = searchParams.get("source") ?? "";
  const source = SOURCES.includes(sourceParam) ? sourceParam : "";
  const clientParam = searchParams.get("client") ?? "";
  const client = CLIENTS.includes(clientParam) ? clientParam : "";
  const surfaceParam = searchParams.get("surface") ?? "";
  const surface = SURFACES.includes(surfaceParam) ? surfaceParam : "";
  const stackParam = searchParams.get("stack") ?? "";
  const stack = STACKS.includes(stackParam) ? stackParam : "";
  const variantParam = searchParams.get("variant") ?? "";
  const variant = VARIANTS.includes(variantParam) ? variantParam : "";
  const langParam = searchParams.get("lang") ?? "";
  const lang = LANGS.includes(langParam) ? langParam : "";
  const effectiveParam = searchParams.get("effective");
  const effective = effectiveParam === "true" || effectiveParam === "false" ? effectiveParam : "";
  const authParam = searchParams.get("authenticated");
  const authenticated = authParam === "true" || authParam === "false" ? authParam : "";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const sizeRaw = Number(searchParams.get("pageSize") ?? "25");
  const pageSize = PAGE_SIZES.includes(sizeRaw) ? sizeRaw : 25;
  const country = countryParam === "unknown" || /^[A-Z]{2}$/.test(countryParam) ? countryParam : "";

  const params = {
    ...filter.params,
    slug: slug || undefined,
    source: source || undefined,
    client: client || undefined,
    surface: surface || undefined,
    stack: stack || undefined,
    variant: variant || undefined,
    lang: lang || undefined,
    effective: effective || undefined,
    authenticated: authenticated || undefined,
    country: country || undefined,
    region: regionParam || undefined,
    sort: "occurredAt",
    order,
    page,
    pageSize,
  };
  const usage = useAdminQuery<UsageResponse>("usage", params);
  const exporter = useCsvExport("usage");
  const data = usage.data;

  function resetFilters() {
    setCountryInput("");
    setRegionInput("");
    setParams({
      slug: null, source: null, client: null, surface: null, stack: null, variant: null, lang: null,
      effective: null, authenticated: null, country: null, region: null, sort: null, order: null, page: null, pageSize: null,
    });
  }

  function exportCsv() {
    void exporter.run(
      { ...params, locale },
      (result) =>
        result.truncated
          ? L(locale, "已导出前 " + fmtNum(result.count) + " 条，共 " + fmtNum(result.total) + " 条，超出导出上限", "Exported " + fmtNum(result.count) + " of " + fmtNum(result.total) + " rows; export limit reached")
          : L(locale, "已导出 " + fmtNum(result.count) + " 条使用记录", "Exported " + fmtNum(result.count) + " usage rows"),
      L(locale, "导出失败", "Export failed"),
    );
  }

  const extraCount = [client, surface, stack, variant, lang, authenticated, country, regionParam].filter(Boolean).length;
  const [expanded, setExpanded] = useState(extraCount > 0);
  const hasFilters = Boolean(slug || source || effective || extraCount);
  const filters = [
    { key: "source", label: L(locale, "来源", "Source"), value: source, options: SOURCES, labels: SOURCE_LABELS as Record<string, { zh: string; en: string }> },
    { key: "client", label: L(locale, "MCP 客户端", "MCP client"), value: client, options: CLIENTS, labels: CLIENT_LABELS as Record<string, { zh: string; en: string }> },
    { key: "surface", label: L(locale, "网页复制入口", "Web copy surface"), value: surface, options: SURFACES, labels: SURFACE_LABELS as Record<string, { zh: string; en: string }> },
    { key: "stack", label: L(locale, "技术栈", "Stack"), value: stack, options: STACKS, labels: STACK_LABELS as Record<string, { zh: string; en: string }> },
    { key: "variant", label: L(locale, "提示词版本", "Prompt variant"), value: variant, options: VARIANTS, labels: VARIANT_LABELS as Record<string, { zh: string; en: string }> },
    { key: "lang", label: L(locale, "提示词语言", "Prompt language"), value: lang, options: LANGS, labels: LANG_LABELS as Record<string, { zh: string; en: string }> },
  ];
  function filterSelect(item: (typeof filters)[number]) {
    return (
      <label key={item.key} className="fc-field fc-filter-w-md">
        <span>{item.label}</span>
        <select className="fc-select" value={item.value} onChange={(event) => setParams({ [item.key]: event.target.value || null, page: null })}>
          <option value="">{L(locale, "全部", "All")}</option>
          {item.options.map((option) => <option key={option} value={option}>{labelFor(item.labels, option, locale)}</option>)}
        </select>
      </label>
    );
  }

  return (
    <>
      <PageHeader
        title={L(locale, "使用记录", "Usage log")}
        description={L(locale, "查看网页复制和 MCP 获取记录，包括重复使用。", "Review web copies and MCP fetches, including repeats.")}
      >
        <ExportMessage message={exporter.message} />
        <button type="button" className="fc-btn fc-btn-primary" onClick={exportCsv} disabled={exporter.exporting}>
          {exporter.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出 CSV", "Export CSV")}
        </button>
      </PageHeader>

      <Card
        title={L(locale, "使用事件明细", "Usage events")}
        subtitle={data ? data.range.from + " – " + data.range.to + " · " + L(locale, "北京时间", "Beijing time") : undefined}
      >
        <div className="fc-usage-filters">
          <div className="fc-filters">
            <label className="fc-field fc-filter-w-lg">
              <span>{L(locale, "组件", "Effect")}</span>
              <select className="fc-select" value={slug} onChange={(event) => setParams({ slug: event.target.value || null, page: null })}>
                <option value="">{L(locale, "全部组件", "All effects")}</option>
                {adminEffects.map((item) => <option key={item.slug} value={item.slug}>{item.name[locale]}</option>)}
              </select>
            </label>
            {filterSelect(filters[0])}
            <label className="fc-field fc-filter-w-md">
              <span>{L(locale, "去重状态", "Dedup status")}</span>
              <select className="fc-select" value={effective} onChange={(event) => setParams({ effective: event.target.value || null, page: null })}>
                <option value="">{L(locale, "全部", "All")}</option>
                <option value="true">{L(locale, "已计入有效次数", "Counted as effective")}</option>
                <option value="false">{L(locale, "未计入有效次数", "Not effective")}</option>
              </select>
            </label>
            <label className="fc-field fc-filter-w-sm">
              <span>{L(locale, "每页", "Per page")}</span>
              <select className="fc-select" value={pageSize} onChange={(event) => setParams({ pageSize: Number(event.target.value) === 25 ? null : event.target.value, page: null })}>
                {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
            <button type="button" className="fc-btn" aria-expanded={expanded} aria-controls="usage-more" onClick={() => setExpanded(!expanded)}>
              {expanded ? L(locale, "收起筛选", "Fewer filters") : L(locale, "更多筛选", "More filters")}
              {extraCount > 0 ? " (" + extraCount + ")" : ""}
            </button>
            <button type="button" className="fc-btn" onClick={resetFilters} disabled={!hasFilters && order === "desc" && pageSize === 25 && page === 1 && !countryInput && !regionInput}>{L(locale, "清空筛选", "Clear filters")}</button>
          </div>
          <div id="usage-more" className="fc-usage-more" hidden={!expanded}>
            <div className="fc-filters">
              {filters.slice(1).map(filterSelect)}
              <label className="fc-field fc-filter-w-md">
                <span>{L(locale, "登录状态", "Session")}</span>
                <select className="fc-select" value={authenticated} onChange={(event) => setParams({ authenticated: event.target.value || null, page: null })}>
                  <option value="">{L(locale, "全部", "All")}</option>
                  <option value="true">{L(locale, "已登录用户", "Signed in")}</option>
                  <option value="false">{L(locale, "游客 / 匿名", "Guest / anonymous")}</option>
                </select>
              </label>
              <label className="fc-field fc-filter-w-sm">
                <span>{L(locale, "国家代码", "Country code")}</span>
                <input className="fc-input" value={countryInput} maxLength={7} placeholder={L(locale, "如 CN", "e.g. CN")} onChange={(event) => setCountryInput(event.target.value)} title={L(locale, "两位 ISO 国家代码，或输入 unknown 筛选未知地区", "Two-letter ISO country code, or unknown for unrecognized regions")} />
              </label>
              <label className="fc-field fc-filter-w-md">
                <span>{L(locale, "省份 / 州", "Region")}</span>
                <input className="fc-input" value={regionInput} maxLength={80} placeholder={L(locale, "如 上海市", "e.g. Shanghai")} onChange={(event) => setRegionInput(event.target.value)} />
              </label>
            </div>
            <Note>{L(locale, "国家代码用两位字母，如 CN、US。输入 unknown 可筛选未知地区。", "Use two-letter country codes such as CN or US. Enter unknown for unrecognized regions.")}</Note>
          </div>
        </div>

        {usage.error && !data ? (
          <div className="fc-details"><AdminErrorState error={usage.error} onRetry={usage.reload} locale={locale} /></div>
        ) : !data ? (
          <LoadingGrid cards={4} rows={2} locale={locale} />
        ) : (
          <>
            <div className="fc-info-grid" style={{ marginBottom: 12 }}>
              <div className="fc-info-cell"><div className="label">{L(locale, "符合筛选的原始次数", "Raw events matching filters")}</div><div className="value">{fmtNum(data.summary.raw)}</div></div>
              <div className="fc-info-cell"><div className="label">{L(locale, "其中计入有效次数", "Counted as effective")}</div><div className="value">{fmtNum(data.summary.effective)}</div></div>
              <div className="fc-info-cell"><div className="label">{L(locale, "未计入有效次数", "Not effective")}</div><div className="value">{fmtNum(data.summary.duplicates)}</div></div>
              <div className="fc-info-cell"><div className="label">{L(locale, "数据更新于", "Updated")}</div><div className="value" style={{ fontSize: 13 }}>{fmtDateTime(data.updatedAt)}</div></div>
            </div>
            <div className="fc-table-wrap fc-table-tall">
              <table className="fc-table">
                <thead>
                  <tr>
                    <th aria-sort={order === "asc" ? "ascending" : "descending"}>
                      <button type="button" className="fc-th-sort" onClick={() => setParams({ order: order === "desc" ? "asc" : null, page: null })} title={L(locale, "点击切换时间排序", "Toggle time order")}>
                        {L(locale, "发生时间（北京时间）", "Time (Beijing)")}
                        <span className="fc-th-arrow" aria-hidden="true">{order === "asc" ? "▲" : "▼"}</span>
                      </button>
                    </th>
                    <th>{L(locale, "组件", "Effect")}</th>
                    <th>{L(locale, "事件类型", "Event")}</th>
                    <th>{L(locale, "渠道 / 入口", "Channel / surface")}</th>
                    <th>{L(locale, "地区", "Region")}</th>
                    <th>{L(locale, "技术栈", "Stack")}</th>
                    <th>{L(locale, "版本", "Variant")}</th>
                    <th>{L(locale, "语言", "Language")}</th>
                    <th>{L(locale, "登录状态", "Session")}</th>
                    <th>{L(locale, "设备 / 浏览器 / 系统", "Device / browser / OS")}</th>
                    <th>{L(locale, "去重状态", "Dedup status")}</th>
                    <th>{L(locale, "记录 ID", "Record ID")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.length === 0 ? (
                    <tr>
                      <td colSpan={12}>
                        <EmptyState>{hasFilters ? L(locale, "没有符合筛选条件的使用记录，试试清空筛选。", "No usage events match these filters. Try clearing them.") : L(locale, "所选范围内暂无使用明细。上线后发生的网页复制和 MCP 获取会记录在这里。", "No usage details in this range. Web copies and MCP fetches after launch will appear here.")}</EmptyState>
                      </td>
                    </tr>
                  ) : data.rows.map((row) => (
                    <tr key={row.id}>
                      <td className="fc-mono fc-nowrap">{fmtDateTime(row.occurredAt)}</td>
                      <td>
                        <div className="fc-cell-main">
                          <Link className="fc-link" href={effectReportHref(filter.href("/admin/effects/" + row.slug), source)}>{adminEffectName(row.slug, locale)}</Link>
                          <span className="fc-mono">{row.slug}</span>
                        </div>
                      </td>
                      <td>{labelFor(SOURCE_LABELS, row.source, locale)}</td>
                      <td>
                        {row.source === "web"
                          ? labelFor(SURFACE_LABELS, row.surface ?? "other", locale)
                          : "MCP · " + labelFor(CLIENT_LABELS, row.client ?? "unknown", locale)}
                      </td>
                      <td>{row.country ? countryDisplay(row.country, locale) + (row.region ? " · " + row.region : "") + (row.city ? " · " + row.city : "") : L(locale, "未知", "Unknown")}</td>
                      <td>{labelFor(STACK_LABELS, row.stack, locale)}</td>
                      <td>{labelFor(VARIANT_LABELS, row.variant, locale)}</td>
                      <td>{labelFor(LANG_LABELS, row.lang, locale)}</td>
                      <td>{row.authenticated ? L(locale, "已登录", "Signed in") : L(locale, "游客", "Guest")}</td>
                      <td className="fc-small">
                        {row.source === "web"
                          ? labelFor(DEVICE_LABELS, row.deviceType || "unknown", locale) + " / " + labelFor(BROWSER_LABELS, row.browser || "unknown", locale) + " / " + labelFor(OS_LABELS, row.os || "unknown", locale)
                          : L(locale, "MCP 无浏览器环境", "No browser on MCP")}
                      </td>
                      <td><DedupBadge reason={row.dedupReason} locale={locale} /></td>
                      <td className="fc-mono" title={row.id}>{shortId(row.id)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="fc-table-foot">
                <Pagination page={data.page} pageSize={data.pageSize} total={data.total} totalPages={Math.max(1, data.totalPages)} onChange={(nextPage) => setParams({ page: nextPage <= 1 ? null : nextPage })} locale={locale} unit={L(locale, "条记录", "events")} />
              </div>
            </div>
            <div className="fc-details">
              <Note>{L(locale, "以上次数按当前筛选统计。有效次数按 5 分钟去重，未计入的记录包括重复操作和缺少身份信息的操作。", "Totals reflect the current filters. Effective uses are deduplicated over five minutes. Excluded events include repeats and records without a reliable identity.")}</Note>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
