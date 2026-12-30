"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/providers/Providers";
import { adminEffects, adminEffectName } from "@/lib/admin-effects";
import { fmtDateTime, fmtNum, fmtRatio } from "@/lib/admin-format";
import { CLIENT_LABELS, L, LANG_LABELS, SOURCE_LABELS, STACK_LABELS, VARIANT_LABELS, labelFor } from "@/lib/admin-i18n";
import type { StacksResponse, UsersResponse } from "@/lib/admin-types";
import { BarList, LineChart } from "../Charts";
import { useAdminQuery, useCsvExport, useRangeFilter } from "../hooks";
import { AdminErrorState, Card, ExportMessage, KpiCard, LoadingGrid, Note, PageHeader } from "../ui";

const SOURCES = ["all", "web", "mcp"];
const STACKS = ["auto", "react", "vanilla", "gsap", "vue"];

export function UsersView() {
  const { locale } = useLocale();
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
  const stacks = useAdminQuery<StacksResponse>("stacks", { ...filter.params, source: stackSource === "all" ? undefined : stackSource, slug: stackSlug || undefined });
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
      { ...filter.params, locale },
      (result) => L(locale, "已导出 " + result.count + " 行技术栈组合。", "Exported " + result.count + " stack combinations."),
      L(locale, "导出失败", "Export failed"),
    );
  }

  const totals = data?.totals;
  const series = data?.series ?? [];
  const combos = (stacks.data?.combos ?? []).filter((row) => {
    if (stackSource !== "all" && row.source !== stackSource) return false;
    if (stack && row.stack !== stack) return false;
    return true;
  });
  const stackRows = (stacks.data?.stacks ?? []).filter((row) => !stack || row.stack === stack);

  return (
    <>
      <PageHeader
        title={L(locale, "用户分析", "Users")}
        description={L(locale, "注册、收藏、点赞与登录/游客使用的匿名汇总。不展示任何个人资料、密码、原始 IP 或完整访问轨迹。", "Anonymous summaries of registrations, favorites, likes, and signed-in versus guest usage. No personal profiles, passwords, raw IPs, or full visit trails are shown.")}
      />
      <div className="fc-content">
        {loading && !data ? <LoadingGrid cards={4} rows={4} locale={locale} /> : error && !data ? (
          <AdminErrorState error={error} onRetry={reload} locale={locale} />
        ) : data && totals ? (
          <>
            <div className={"fc-grid-kpi" + (loading ? " fc-refreshing" : "")}>
              <KpiCard label={L(locale, "注册用户总数", "Total registered users")} value={fmtNum(totals.totalUsers)} hint={L(locale, "注册自 ", "Registered since ") + fmtDateTime(data.registeredSince)} current={totals.rangeNewUsers} previous={totals.prevRangeNewUsers} locale={locale} title={L(locale, "新增用户（所选时间范围）对比上一等长时间段", "New users in the selected range compared with the previous equal period")} />
              <KpiCard label={L(locale, "今日新增用户", "New users today")} value={fmtNum(totals.newToday)} hint={L(locale, "北京时间自然日", "Beijing calendar day")} locale={locale} />
              <KpiCard label={L(locale, "近 7 天新增", "New in last 7 days")} value={fmtNum(totals.new7d)} hint={L(locale, "含今日，按北京时间", "Including today, Asia/Shanghai")} locale={locale} />
              <KpiCard label={L(locale, "近 30 天新增", "New in last 30 days")} value={fmtNum(totals.new30d)} hint={L(locale, "含今日，按北京时间", "Including today, Asia/Shanghai")} locale={locale} />
              <KpiCard label={L(locale, "邮箱注册占比", "Email sign-up share")} value={fmtRatio(data.providers.emailRatio)} hint={fmtNum(data.providers.email) + " / " + fmtNum(totals.totalUsers)} locale={locale} />
              <KpiCard label={L(locale, "GitHub 注册占比", "GitHub sign-up share")} value={fmtRatio(data.providers.githubRatio)} hint={fmtNum(data.providers.github) + " / " + fmtNum(totals.totalUsers)} locale={locale} />
              <KpiCard label={L(locale, "登录用户使用（有效）", "Signed-in effective usage")} value={fmtNum(data.usageByAuth.authenticated.effective)} hint={L(locale, "原始 " + fmtNum(data.usageByAuth.authenticated.raw) + " · 占比 " + fmtRatio(data.usageByAuth.authenticatedRatio), "Raw " + fmtNum(data.usageByAuth.authenticated.raw) + " · " + fmtRatio(data.usageByAuth.authenticatedRatio))} locale={locale} />
              <KpiCard label={L(locale, "游客使用（有效）", "Guest effective usage")} value={fmtNum(data.usageByAuth.guest.effective)} hint={L(locale, "原始 " + fmtNum(data.usageByAuth.guest.raw) + " · 占比 " + fmtRatio(data.usageByAuth.guestRatio), "Raw " + fmtNum(data.usageByAuth.guest.raw) + " · " + fmtRatio(data.usageByAuth.guestRatio))} locale={locale} />
            </div>
            <Card title={L(locale, "用户与互动趋势", "User and engagement trends")} subtitle={L(locale, "活跃用户指当日发生网页提示词复制的登录账号；MCP 调用无法关联到账号。", "Active users are signed-in accounts with a web prompt copy on that Beijing day; MCP calls are not linked to accounts.")}>
              <LineChart
                labels={series.map((item) => item.day)}
                series={[
                  { key: "newUsers", label: L(locale, "新增用户", "New users"), color: "var(--ad-blue)", values: series.map((item) => item.newUsers) },
                  { key: "activeUsers", label: L(locale, "活跃用户", "Active users"), color: "var(--ad-purple)", values: series.map((item) => item.activeUsers) },
                  { key: "favoritesAdded", label: L(locale, "新增收藏", "Favorites added"), color: "var(--ad-green)", values: series.map((item) => item.favoritesAdded) },
                  { key: "likesAdded", label: L(locale, "新增点赞", "Likes added"), color: "var(--ad-amber)", values: series.map((item) => item.likesAdded) },
                ]}
                emptyLabel={L(locale, "所选时间范围暂无趋势数据", "No trend data in this range")}
                uncollectedLabel={L(locale, "未采集", "Not collected")}
                ariaLabel={L(locale, "用户与互动趋势", "User and engagement trends")}
              />
              <Note>{L(locale, "活跃用户与收藏/点赞按日趋势从明细统计上线开始采集；更早日期只保留当前存量（收藏 " + fmtNum(totals.favorites) + " · 点赞 " + fmtNum(totals.likes) + "）。" , "Active-user and daily favorite/like trends are collected from the detail tracking start date; earlier dates only have current totals (" + fmtNum(totals.favorites) + " favorites, " + fmtNum(totals.likes) + " likes).")}</Note>
            </Card>
            <Card
              title={L(locale, "技术栈与提示词偏好", "Stack and prompt preferences")}
              subtitle={L(locale, "按原始与有效使用次数交叉分析技术栈、提示词版本与语言。", "Cross-analyze stacks, prompt versions, and languages by raw and effective usage.")}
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
                  <button type="button" className="fc-btn fc-btn-ghost" onClick={exportStacks} disabled={stacksCsv.exporting}>
                    {stacksCsv.exporting ? L(locale, "导出中", "Exporting") : L(locale, "导出组合 CSV", "Export combos CSV")}
                  </button>
                </div>
              }
            >
              <ExportMessage message={stacksCsv.message} />
              {stacks.error && !stacks.data ? <AdminErrorState error={stacks.error} onRetry={stacks.reload} locale={locale} /> : (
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
                  <Note>{L(locale, "明细统计开始时间：", "Detail tracking start: ")}{fmtDateTime(stacks.data?.trackingStartAt)} · {L(locale, "更新于", "updated")} {fmtDateTime(stacks.data?.updatedAt)}</Note>
                </>
              )}
            </Card>
            <Note>{L(locale, "统计起始说明：活跃用户是指当日至少成功复制过一次网页提示词的登录账号。MCP 使用无法关联到账号。所有账号的注册时间均可统计。收藏与点赞趋势只反映当前仍保存在数据库中的记录。", "Collection notes: Active users are signed-in accounts with at least one web prompt copy on that Beijing day. MCP usage cannot be linked to accounts. Account creation timestamps are available for all accounts. Favorites and likes trends only cover records still stored in the database.")} {L(locale, "更新时间：", "Updated: ")}{fmtDateTime(data.updatedAt)}</Note>
          </>
        ) : null}
      </div>
    </>
  );
}
