"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/providers/Providers";
import {useAdminEffects} from "../useAdminEffects";
import { fmtDate, fmtDateTime, fmtNum } from "@/lib/admin-format";
import { L, LANG_LABELS, SOURCE_LABELS, STACK_LABELS, VARIANT_LABELS, labelFor } from "@/lib/admin-i18n";
import type { StacksResponse, UsersResponse } from "@/lib/admin-types";
import { BarList, LineChart, SplitChart } from "../Charts";
import { UsageSplitCard } from "../UsageSplitCard";
import { useAdminQuery, useCsvExport, useRangeFilter } from "../hooks";
import { AdminErrorState, Card, ExportMessage, KpiCard, LoadingGrid, Note, PageHeader } from "../ui";

const SOURCES = ["all", "web", "mcp"];
const STACKS = ["auto", "react", "vanilla", "gsap", "vue"];

export function UsersView() {
  const { locale } = useLocale();
  const {adminEffects,adminEffectName}=useAdminEffects();
  const filter = useRangeFilter();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const stackSourceRaw = searchParams.get("stackSource") ?? "all";
  const stackSource = SOURCES.includes(stackSourceRaw) ? stackSourceRaw : "all";
  const stackSlugRaw = searchParams.get("stackSlug") ?? "";
  const stackSlug = adminEffects.some((item) => item.slug === stackSlugRaw) ? stackSlugRaw : "";
  const stackFilter = searchParams.get("stack") ?? "";
  const stack = STACKS.includes(stackFilter) ? stackFilter : "";
  const { data, loading, error, reload } = useAdminQuery<UsersResponse>("users/summary", filter.params);
  const stackParams = {
    ...filter.params,
    source: stackSource === "all" ? undefined : stackSource,
    slug: stackSlug || undefined,
    stack: stack || undefined,
  };
  const stacks = useAdminQuery<StacksResponse>("stacks", stackParams);
  const stacksCsv = useCsvExport("stacks");

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") params.delete(key);
    else params.set(key, value);
    const qs = params.toString();
    router.replace(pathname + (qs ? "?" + qs : ""), { scroll: false });
  }

  function exportStacks() {
    void stacksCsv.run(
      { ...stackParams, locale },
      (result) => L(locale, "已导出 " + result.count + " 行技术栈组合。", "Exported " + result.count + " stack combinations."),
      L(locale, "导出失败", "Export failed"),
    );
  }

  const totals = data?.totals;
  const series = data?.series ?? [];
  const usageStart = data?.trackingStartAt ? fmtDate(data.trackingStartAt) : null;
  const combos = stacks.data?.combos ?? [];
  const stackRows = stacks.data?.stacks ?? [];

  return (
    <>
      <PageHeader
        title={L(locale, "用户分析", "Users")}
        description={L(locale, "注册、收藏、点赞与登录/游客使用的匿名汇总。不展示任何个人资料、密码、原始 IP 或完整访问轨迹。", "Anonymous summaries of registrations, favorites, likes, and signed-in versus guest usage. No personal profiles, passwords, raw IPs, or full visit trails are shown.")}
      />
      <div className="fc-content">
        {loading && !data ? <LoadingGrid cards={5} rows={4} locale={locale} /> : error && !data ? (
          <AdminErrorState error={error} onRetry={reload} locale={locale} />
        ) : data && totals ? (
          <>
            <div className="fc-grid-kpi fc-grid-kpi-5">
              <KpiCard label={L(locale, "注册用户总数", "Total registered users")} value={fmtNum(totals.totalUsers)} hint={L(locale, "最早注册于 ", "First registration on ") + fmtDate(data.registeredSince)} locale={locale} />
              <KpiCard
                label={L(locale, "所选期间新增用户", "New users in range")}
                value={fmtNum(totals.rangeNewUsers)}
                current={totals.prevRangeNewUsers === null ? undefined : totals.rangeNewUsers}
                previous={totals.prevRangeNewUsers}
                hint={totals.prevRangeNewUsers === null ? L(locale, "全部时间", "All time") : L(locale, "上期 ", "Previous period ") + fmtNum(totals.prevRangeNewUsers)}
                locale={locale}
              />
              <KpiCard label={L(locale, "今日新增用户", "New users today")} value={fmtNum(totals.newToday)} hint={L(locale, "北京时间自然日", "Beijing calendar day")} locale={locale} />
              <KpiCard label={L(locale, "近 7 天新增", "New in last 7 days")} value={fmtNum(totals.new7d)} hint={L(locale, "含今日，按北京时间", "Including today, Asia/Shanghai")} locale={locale} />
              <KpiCard label={L(locale, "近 30 天新增", "New in last 30 days")} value={fmtNum(totals.new30d)} hint={L(locale, "含今日，按北京时间", "Including today, Asia/Shanghai")} locale={locale} />
            </div>
            <div className="fc-grid fc-grid-2">
              <Card title={L(locale, "账号类型", "Account types")} subtitle={L(locale, "全部注册账号，不受日期筛选影响", "All registered accounts, regardless of the date filter")}>
                <SplitChart
                  items={[
                    { label: L(locale, "仅邮箱", "Email only"), color: "var(--ad-blue)", value: data.providers.email },
                    { label: "GitHub", color: "var(--ad-purple)", value: data.providers.github },
                  ]}
                  totalLabel={L(locale, "账号总数", "Accounts")}
                  emptyLabel={L(locale, "暂无注册账号", "No registered accounts")}
                />
              </Card>
              <UsageSplitCard
                title={L(locale, "按登录状态统计使用次数", "Usage by sign-in status")}
                groups={[
                  { label: L(locale, "已登录", "Signed in"), color: "var(--ad-teal)", ...data.usageByAuth.authenticated },
                  { label: L(locale, "游客和 MCP", "Guests and MCP"), color: "var(--ad-amber)", ...data.usageByAuth.guest },
                ]}
              >
                <Note>{usageStart
                  ? L(locale, "仅统计保留的使用明细，最早记录于 ", "Based on retained usage records since ") + usageStart
                  : L(locale, "暂无使用明细", "No usage records yet")}</Note>
              </UsageSplitCard>
            </div>
            <Card title={L(locale, "用户与互动趋势", "User and engagement trends")} subtitle={L(locale, "活跃用户指当天至少复制过一次网页提示词的登录账号。MCP 调用无法关联到账号。", "Active users are signed-in accounts with a web prompt copy on that Beijing day. MCP calls are not linked to accounts.")}>
              <LineChart
                labels={series.map((item) => item.day)}
                series={[
                  { key: "newUsers", label: L(locale, "新增用户", "New users"), color: "var(--ad-blue)", values: series.map((item) => item.newUsers) },
                  { key: "activeUsers", label: L(locale, "活跃用户", "Active users"), color: "var(--ad-purple)", values: series.map((item) => usageStart && item.day >= usageStart ? item.activeUsers : null) },
                  { key: "favoritesAdded", label: L(locale, "新增收藏", "Favorites added"), color: "var(--ad-green)", values: series.map((item) => item.favoritesAdded) },
                  { key: "likesAdded", label: L(locale, "新增点赞", "Likes added"), color: "var(--ad-amber)", values: series.map((item) => item.likesAdded) },
                ]}
                emptyLabel={L(locale, "所选时间范围暂无趋势数据", "No trend data in this range")}
                uncollectedLabel={L(locale, "未采集", "Not collected")}
                ariaLabel={L(locale, "用户与互动趋势", "User and engagement trends")}
              />
              <Note>{L(locale, "收藏和点赞趋势只包含当前保留的记录。现有 " + fmtNum(totals.favorites) + " 条收藏、" + fmtNum(totals.likes) + " 条点赞。", "Trends reflect the " + fmtNum(totals.favorites) + " favorites and " + fmtNum(totals.likes) + " likes that are still active.")}</Note>
            </Card>
            <Card
              title={L(locale, "技术栈与提示词偏好", "Stack and prompt preferences")}
              subtitle={data.range.isAll
                ? L(locale, "全部时间包含历史汇总。筛选条件同时应用于图表、表格和导出文件。", "All time includes historical totals. Filters apply to the charts, table, and CSV.")
                : L(locale, "按所选日期内的使用明细统计。筛选条件同时应用于图表、表格和导出文件。", "Based on usage records in the selected range. Filters apply to the charts, table, and CSV.")}
              action={
                <div className="fc-toolbar">
                  <select className="fc-select" value={stackSource} aria-label={L(locale, "来源", "Source")} onChange={(event) => setParam("stackSource", event.target.value)}>
                    {SOURCES.map((item) => <option key={item} value={item}>{item === "all" ? L(locale, "全部来源", "All sources") : labelFor(SOURCE_LABELS, item, locale)}</option>)}
                  </select>
                  <select className="fc-select" value={stackSlug} aria-label={L(locale, "组件", "Effect")} onChange={(event) => setParam("stackSlug", event.target.value)}>
                    <option value="">{L(locale, "全部组件", "All effects")}</option>
                    {adminEffects.map((item) => <option key={item.slug} value={item.slug}>{item.name[locale]}</option>)}
                  </select>
                  <select className="fc-select" value={stack} aria-label={L(locale, "技术栈", "Stack")} onChange={(event) => setParam("stack", event.target.value)}>
                    <option value="">{L(locale, "全部技术栈", "All stacks")}</option>
                    {STACKS.map((item) => <option key={item} value={item}>{labelFor(STACK_LABELS, item, locale)}</option>)}
                  </select>
                  <button type="button" className="fc-btn fc-btn-ghost" onClick={exportStacks} disabled={stacksCsv.exporting || stacks.loading}>
                    {stacksCsv.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出组合 CSV", "Export combos CSV")}
                  </button>
                </div>
              }
            >
              <ExportMessage message={stacksCsv.message} />
              {stacks.loading ? <LoadingGrid cards={2} rows={2} locale={locale} /> : stacks.error && !stacks.data ? <AdminErrorState error={stacks.error} onRetry={stacks.reload} locale={locale} /> : (
                <>
                  <div className="fc-two-col">
                    <div>
                      <h3 className="fc-subtitle">{L(locale, "技术栈分布", "Stacks")}</h3>
                      <BarList items={stackRows.map((item) => ({ key: item.stack, label: labelFor(STACK_LABELS, item.stack, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无使用数据", "No usage data")} ranked />
                    </div>
                    <div>
                      <h3 className="fc-subtitle">{L(locale, "提示词版本", "Prompt versions")}</h3>
                      <BarList color="var(--ad-purple)" items={(stacks.data?.variants ?? []).map((item) => ({ key: item.variant, label: labelFor(VARIANT_LABELS, item.variant, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无使用数据", "No usage data")} />
                      <h3 className="fc-subtitle fc-mt">{L(locale, "提示词语言", "Prompt languages")}</h3>
                      <BarList color="var(--ad-green)" items={(stacks.data?.langs ?? []).map((item) => ({ key: item.lang, label: labelFor(LANG_LABELS, item.lang, locale), value: item.raw, secondary: L(locale, "有效 ", "effective ") + fmtNum(item.effective) }))} emptyLabel={L(locale, "暂无使用数据", "No usage data")} />
                    </div>
                  </div>
                  <div className="fc-table-wrap">
                    <table className="fc-table fc-mini-table">
                      <thead><tr>
                        <th scope="col">{L(locale, "来源", "Source")}</th>
                        <th scope="col">{L(locale, "技术栈", "Stack")}</th>
                        <th scope="col">{L(locale, "版本", "Version")}</th>
                        <th scope="col">{L(locale, "语言", "Language")}</th>
                        <th scope="col" className="fc-num">{L(locale, "原始次数", "Raw")}</th>
                        <th scope="col" className="fc-num">{L(locale, "有效次数", "Effective")}</th>
                      </tr></thead>
                      <tbody>
                        {combos.map((row) => (
                          <tr key={row.source + "|" + row.stack + "|" + row.variant + "|" + row.lang}>
                            <td>{labelFor(SOURCE_LABELS, row.source, locale)}</td>
                            <td>{labelFor(STACK_LABELS, row.stack, locale)}</td>
                            <td>{labelFor(VARIANT_LABELS, row.variant, locale)}</td>
                            <td>{labelFor(LANG_LABELS, row.lang, locale)}</td>
                            <td className="fc-num">{fmtNum(row.raw)}</td>
                            <td className="fc-num">{fmtNum(row.effective)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {combos.length === 0 ? <p className="fc-muted fc-empty-inline">{L(locale, "当前筛选下没有技术栈组合数据。", "No stack combinations for the current filters.")}{stackSlug ? " · " + adminEffectName(stackSlug, locale) : ""}</p> : null}
                  </div>
                  <Note>{L(locale, "最早保留的明细 ", "Earliest retained record ")}{fmtDateTime(stacks.data?.trackingStartAt)} · {L(locale, "更新于", "Updated")} {fmtDateTime(stacks.data?.updatedAt)}</Note>
                </>
              )}
            </Card>
          </>
        ) : null}
      </div>
    </>
  );
}
