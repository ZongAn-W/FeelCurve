"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/providers/Providers";
import { adminEffectName } from "@/lib/admin-effects";
import { fmtDateTime, fmtNum, fmtRatio } from "@/lib/admin-format";
import { L, countryDisplay } from "@/lib/admin-i18n";
import type { RegionsResponse } from "@/lib/admin-types";
import { BarList } from "../Charts";
import { useAdminQuery, useCsvExport, useRangeFilter } from "../hooks";
import { AdminErrorState, Card, EmptyState, ExportMessage, KpiCard, LoadingGrid, Note, PageHeader } from "../ui";

const SOURCES = ["all", "web", "mcp"];

export function RegionsView() {
  const { locale } = useLocale();
  const filter = useRangeFilter();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sourceRaw = searchParams.get("source") ?? "all";
  const source = SOURCES.includes(sourceRaw) ? sourceRaw : "all";
  const { data, loading, error, reload } = useAdminQuery<RegionsResponse>("regions", { ...filter.params, source: source === "all" ? undefined : source });
  const csv = useCsvExport("regions");

  function setSource(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") params.delete("source");
    else params.set("source", next);
    const qs = params.toString();
    router.replace(pathname + (qs ? "?" + qs : ""), { scroll: false });
  }

  function exportCsv() {
    void csv.run(
      { ...filter.params, source: source === "all" ? undefined : source, locale },
      (result) => L(locale, "已导出 " + result.count + " 行地域数据。", "Exported " + result.count + " region rows."),
      L(locale, "导出失败", "Export failed"),
    );
  }

  function usageHref(slug: string, country?: string) {
    const params = new URLSearchParams();
    if (filter.range === "custom") { params.set("range", "custom"); params.set("from", filter.from); params.set("to", filter.to); }
    else params.set("range", filter.range);
    params.set("slug", slug);
    if (source !== "all") params.set("source", source);
    if (country && country !== "unknown") params.set("country", country);
    return "/admin/usage?" + params.toString();
  }

  const totals = data?.totals;
  const countries = data?.countries ?? [];
  const provinces = data?.chinaProvinces ?? [];
  const cities = data?.cities ?? [];
  const knownCountries = countries.filter((item) => item.country !== "unknown") ?? [];

  return (
    <>
      <PageHeader
        title={L(locale, "地域分析", "Regions")}
        description={L(locale, "通过服务器本地离线 IP 数据库估算的大致来源地区。不保存原始 IP，不向第三方发送用户 IP，无法识别时归入未知。", "Approximate regions from a local offline IP database. Raw IPs are never stored or sent to third parties; unrecognized addresses are grouped as unknown.")}
      >
        <div className="fc-toolbar">
          <div className="fc-segmented" role="group" aria-label={L(locale, "来源筛选", "Source filter")}>
            {SOURCES.map((item) => (
              <button key={item} type="button" className={source === item ? "fc-seg-btn fc-seg-active" : "fc-seg-btn"} aria-pressed={source === item} onClick={() => setSource(item)}>
                {item === "all" ? L(locale, "全部", "All") : item === "web" ? L(locale, "网页", "Web") : "MCP"}
              </button>
            ))}
          </div>
          <button type="button" className="fc-btn" onClick={exportCsv} disabled={csv.exporting}>
            {csv.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出 CSV", "Export CSV")}
          </button>
        </div>
      </PageHeader>
      <ExportMessage message={csv.message} />
      <div className="fc-content">
        {loading && !data ? <LoadingGrid cards={4} rows={4} locale={locale} /> : error && !data ? (
          <AdminErrorState error={error} onRetry={reload} locale={locale} />
        ) : data && totals ? (
          <>
            <div className={"fc-grid-kpi" + (loading ? " fc-refreshing" : "")}>
              <KpiCard label={L(locale, "地区访问量 PV", "Regional page views")} value={fmtNum(totals.pv)} hint={L(locale, "PageViewEvent", "PageViewEvent")} locale={locale} />
              <KpiCard label={L(locale, "地区独立访客 UV", "Regional unique visitors")} value={fmtNum(totals.uv)} hint={L(locale, "范围内整体去重", "Distinct across the range")} locale={locale} />
              <KpiCard label={L(locale, "原始使用次数", "Raw usage")} value={fmtNum(totals.rawUsage)} hint={L(locale, "网页 " + fmtNum(totals.webRaw) + " · MCP " + fmtNum(totals.mcpRaw), "Web " + fmtNum(totals.webRaw) + " · MCP " + fmtNum(totals.mcpRaw))} locale={locale} />
              <KpiCard label={L(locale, "有效使用次数", "Effective usage")} value={fmtNum(totals.effectiveUsage)} hint={L(locale, "网页 " + fmtNum(totals.webEffective) + " · MCP " + fmtNum(totals.mcpEffective), "Web " + fmtNum(totals.webEffective) + " · MCP " + fmtNum(totals.mcpEffective))} locale={locale} />
            </div>
            <div className="fc-two-col">
              <Card title={L(locale, "国家或地区分布", "Countries and regions")} subtitle={L(locale, "按访问量 PV 排序", "Sorted by page views")}>
                <BarList ranked items={countries.map((item) => ({ key: item.country, label: countryDisplay(item.country, locale), value: item.pv, secondary: "UV " + fmtNum(item.uv) }))} emptyLabel={L(locale, "所选时间范围暂无地域访问数据", "No regional visit data in this range")} />
              </Card>
              <Card title={L(locale, "中国省份分布", "China provinces")} subtitle={L(locale, "数据来自离线 ip2region；城市级数据仅在可可靠识别时展示", "Offline ip2region lookups; cities only when reliably recognized")}>
                <BarList ranked color="var(--ad-purple)" items={provinces.map((item) => ({ key: item.region, label: item.region, value: item.pv, secondary: "UV " + fmtNum(item.uv) + " · " + L(locale, "有效 ", "eff. ") + fmtNum(item.effectiveUsage) }))} emptyLabel={L(locale, "所选时间范围暂无中国省份数据", "No China province data in this range")} />
              </Card>
            </div>
            <Card title={L(locale, "国家与地区明细", "Country and region details")} subtitle={L(locale, "访问、使用与网页来源占比", "Visits, usage, and web source share")}>
              {countries.length === 0 ? <EmptyState>{L(locale, "暂无数据", "No data")}</EmptyState> : (
                <div className="fc-table-wrap">
                  <table className="fc-table">
                    <thead><tr>
                      <th scope="col">{L(locale, "国家或地区", "Country or region")}</th>
                      <th scope="col" className="fc-num">PV</th><th scope="col" className="fc-num">UV</th>
                      <th scope="col" className="fc-num">{L(locale, "原始使用", "Raw usage")}</th>
                      <th scope="col" className="fc-num">{L(locale, "有效使用", "Effective")}</th>
                      <th scope="col" className="fc-num">{L(locale, "网页原始", "Web raw")}</th>
                      <th scope="col" className="fc-num">{L(locale, "MCP 原始", "MCP raw")}</th>
                      <th scope="col" className="fc-num">{L(locale, "网页来源占比", "Web share")}</th>
                      <th scope="col">{L(locale, "热门组件", "Top effects")}</th>
                    </tr></thead>
                    <tbody>
                      {countries.map((row) => (
                        <tr key={row.country}>
                          <td className="fc-cell-main">{countryDisplay(row.country, locale)}</td>
                          <td className="fc-num">{fmtNum(row.pv)}</td>
                          <td className="fc-num">{fmtNum(row.uv)}</td>
                          <td className="fc-num">{fmtNum(row.rawUsage)}</td>
                          <td className="fc-num">{fmtNum(row.effectiveUsage)}</td>
                          <td className="fc-num">{fmtNum(row.webRaw)}</td>
                          <td className="fc-num">{fmtNum(row.mcpRaw)}</td>
                          <td className="fc-num">{fmtRatio(row.webShare)}</td>
                          <td>
                            <div className="fc-chip-row">
                              {row.topEffects.length === 0 ? <span className="fc-muted">–</span> : row.topEffects.map((effect) => (
                                <Link key={effect.slug} className="fc-chip" href={usageHref(effect.slug, row.country)} title={L(locale, "原始 " + effect.raw + " · 有效 " + effect.effective, "Raw " + effect.raw + " · effective " + effect.effective)}>
                                  {adminEffectName(effect.slug, locale)} <span className="fc-chip-num">{fmtNum(effect.raw)}</span>
                                </Link>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
            <Card title={L(locale, "城市排行", "Cities")} subtitle={L(locale, "仅在离线数据库可靠识别到城市时记录；无法识别时留空而不是猜测", "Recorded only when the offline database reliably resolves a city; left blank instead of guessed")}>
              {cities.length === 0 ? <EmptyState>{L(locale, "所选时间范围暂无可靠的城市级数据", "No reliable city-level data in this range")}</EmptyState> : (
                <div className="fc-table-wrap">
                  <table className="fc-table">
                    <thead><tr>
                      <th scope="col">{L(locale, "国家或地区", "Country")}</th>
                      <th scope="col">{L(locale, "省份或州", "Province or state")}</th>
                      <th scope="col">{L(locale, "城市", "City")}</th>
                      <th scope="col" className="fc-num">PV</th><th scope="col" className="fc-num">UV</th>
                      <th scope="col" className="fc-num">{L(locale, "原始使用", "Raw usage")}</th>
                      <th scope="col" className="fc-num">{L(locale, "有效使用", "Effective")}</th>
                    </tr></thead>
                    <tbody>
                      {cities.map((row) => (
                        <tr key={row.country + "|" + (row.region ?? "") + "|" + (row.city ?? "")}>
                          <td>{countryDisplay(row.country, locale)}</td>
                          <td>{row.region ?? "–"}</td>
                          <td className="fc-cell-main">{row.city ?? "–"}</td>
                          <td className="fc-num">{fmtNum(row.pv)}</td>
                          <td className="fc-num">{fmtNum(row.uv)}</td>
                          <td className="fc-num">{fmtNum(row.rawUsage)}</td>
                          <td className="fc-num">{fmtNum(row.effectiveUsage)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
            <Note>{L(locale, "地域统计从明细采集上线后开始，之前的历史汇总没有地域信息，不计入地域分布，也不会被估算填充。已知国家数：", "Regional statistics begin when detail collection started. Earlier aggregate history has no regional information and is neither counted here nor estimated. Known countries: ")}{knownCountries.length} · {L(locale, "明细开始", "Details since")} {fmtDateTime(data.trackingStartAt)} · {L(locale, "更新于", "Updated")} {fmtDateTime(data.updatedAt)}</Note>
          </>
        ) : null}
      </div>
    </>
  );
}
