"use client";

import { useLocale } from "@/components/providers/Providers";
import { fmtDateTime, fmtDuration, fmtNum, fmtRatio } from "@/lib/admin-format";
import { CHANNEL_LABELS, L, labelFor, type AdminLocale, type LText } from "@/lib/admin-i18n";
import { BarList, LineChart } from "../Charts";
import { useAdminQuery, useRangeFilter } from "../hooks";
import { AdminErrorState, Badge, Card, EmptyState, KpiCard, LoadingGrid, Note, PageHeader, Table, formatStart } from "../ui";

type GrowthMetrics = {
  visitors: number;
  newVisitors: number;
  returningVisitors: number;
  sessions: number;
  pageViews: number;
  engagedMs: number;
  webCopies: number;
  effectiveWebCopies: number;
  copyVisitors: number | null;
  signups: number;
  activatedUsers: number | null;
  registeredAfterCore?: number;
  activatedAfterCore?: number;
  copyRate: number | null;
  signupRate: number | null;
};

type GrowthPrevious = Partial<Pick<GrowthMetrics, "pageViews" | "webCopies" | "effectiveWebCopies" | "signups">> & {
  visitors: number | null;
  sessions: number | null;
};

type GrowthChannel = {
  channel: string;
  visitors: number;
  newVisitors: number;
  returningVisitors: number;
  sessions: number;
  pageViews: number;
  engagedMs: number;
  rawCopies: number;
  effectiveCopies: number;
  copyVisitors: number | null;
  signups: number;
  copyRate: number | null;
  signupRate: number | null;
};

type GrowthCampaign = {
  channel: string;
  source: string;
  medium: string;
  campaign: string;
  visitors: number;
  sessions: number;
  pageViews: number;
  effectiveCopies: number;
  signups: number;
};

type GrowthLanding = {
  channel: string;
  landing: string;
  visitors: number | null;
  newVisitors: number | null;
  pageViews: number;
};

type GrowthSeriesPoint = {
  day: number;
  date: string;
  visitors: number;
  newVisitors: number;
  pv: number;
  sessions: number;
  rawCopies: number;
  effectiveCopies: number;
  signups: number;
  activatedUsers: number | null;
};

type GrowthFunnel = {
  exact: boolean;
  steps: { key: string; value: number }[];
};

type GrowthKeyEvents = {
  events: { name: string; count: number }[];
  accounts: { action: string; method: string; success: boolean; failureReason: string; count: number }[];
};

type GrowthCohort = {
  cohortWeek: number;
  cohortLabel: string;
  channel: string;
  method: string;
  size: number;
  activated: number | null;
  d1Users: number;
  d7Users: number;
  d30Users: number;
  d1Core: number;
  d7Core: number;
  d30Core: number;
  d1Eligible: number;
  d7Eligible: number;
  d30Eligible: number;
  activationRate: number | null;
  d1Rate: number | null;
  d7Rate: number | null;
  d30Rate: number | null;
  d1CoreRate: number | null;
  d7CoreRate: number | null;
  d30CoreRate: number | null;
};

type GrowthReport = {
  range: {
    preset: string;
    from: string;
    to: string;
    fromDay: number;
    toDay: number;
    days: number;
    isAll: boolean;
  };
  liveDetail: boolean;
  visitorBasis: "unique" | "daily-sum";
  detailRetentionDays: number;
  trackingStart: string | null;
  trackingStartSource: "marker" | "archive" | null;
  dataAvailable: boolean;
  unavailableDays?: string[];
  unavailableReasons?: string[];
  generatedAt: string;
  metrics: GrowthMetrics;
  previous: GrowthPrevious | null;
  funnel: GrowthFunnel | null;
  channels: GrowthChannel[];
  campaigns: GrowthCampaign[];
  landings: GrowthLanding[];
  landingHistoryComplete: boolean;
  series: GrowthSeriesPoint[];
  keyEvents: GrowthKeyEvents;
  cohorts: GrowthCohort[];
};

const EVENT_LABELS: Record<string, LText> = {
  cta_click: { zh: "关键入口点击", en: "CTA click" },
  search_result_click: { zh: "搜索结果点击", en: "Search result click" },
  auth_prompt: { zh: "互动前登录提示", en: "Sign-in prompt for reactions" },
  login_start: { zh: "开始登录", en: "Sign-in started" },
  register_start: { zh: "开始注册", en: "Sign-up started" },
  export: { zh: "导出提示词文件", en: "Prompt file exported" },
  copy_link: { zh: "复制链接", en: "Link copied" },
  favorite_added: { zh: "收藏组件", en: "Favorited a component" },
  favorite_removed: { zh: "取消收藏", en: "Removed a favorite" },
  like_added: { zh: "点赞组件", en: "Liked a component" },
  like_removed: { zh: "取消点赞", en: "Removed a like" },
};

const ACCOUNT_ACTION_LABELS: Record<string, LText> = {
  register: { zh: "注册", en: "Register" },
  login: { zh: "登录", en: "Sign in" },
  logout: { zh: "退出登录", en: "Sign out" },
};

const ACCOUNT_METHOD_LABELS: Record<string, LText> = {
  email: { zh: "邮箱", en: "Email" },
  github: { zh: "GitHub", en: "GitHub" },
  session: { zh: "会话", en: "Session" },
};

const FAILURE_LABELS: Record<string, LText> = {
  email_taken: { zh: "邮箱已注册", en: "Email already registered" },
  invalid_credentials: { zh: "邮箱或密码错误", en: "Wrong email or password" },
  invalid_current_password: { zh: "当前密码错误", en: "Wrong current password" },
  too_many_attempts: { zh: "尝试次数过多", en: "Too many attempts" },
  code_invalid: { zh: "验证码错误", en: "Invalid verification code" },
  code_expired: { zh: "验证码已过期", en: "Verification code expired" },
  code_too_many_attempts: { zh: "验证码尝试次数过多", en: "Too many verification attempts" },
  code_too_frequent: { zh: "验证码发送过于频繁", en: "Verification code requested too often" },
  current_password_required: { zh: "缺少当前密码", en: "Current password required" },
  github_email: { zh: "GitHub 未提供可用邮箱", en: "GitHub did not provide a usable email" },
  github_failed: { zh: "GitHub 授权失败", en: "GitHub authorization failed" },
  github_state: { zh: "GitHub 授权状态无效", en: "GitHub authorization state was invalid" },
  github_denied: { zh: "已取消 GitHub 授权", en: "GitHub authorization was canceled" },
  github_link_required: { zh: "需要先关联 GitHub 账号", en: "GitHub account must be linked first" },
  github_linked: { zh: "GitHub 账号已被其他账号关联", en: "GitHub account is already linked elsewhere" },
  github_already_linked: { zh: "已关联其他 GitHub 账号", en: "Another GitHub account is already linked" },
  github_config: { zh: "GitHub 登录未配置", en: "GitHub sign-in is not configured" },
  github_not_configured: { zh: "GitHub 登录未配置", en: "GitHub sign-in is not configured" },
  github_token_exchange_failed: { zh: "GitHub 授权失败", en: "GitHub authorization failed" },
  github_user_fetch_failed: { zh: "读取 GitHub 用户失败", en: "Could not read the GitHub user" },
  unknown: { zh: "未知原因", en: "Unknown reason" },
};

function channelName(channel: string, locale: AdminLocale): string {
  return labelFor(CHANNEL_LABELS, channel || "unknown", locale);
}

function methodName(method: string, locale: AdminLocale): string {
  return labelFor(ACCOUNT_METHOD_LABELS, method, locale);
}

function funnelLabel(key: string, locale: AdminLocale): string {
  if (key === "visitors") return L(locale, "访问访客", "Visitors");
  if (key === "core_action") return L(locale, "完成核心动作", "Completed a core action");
  if (key === "register") return L(locale, "先使用后注册", "Used first, then signed up");
  if (key === "activated") return L(locale, "注册后 7 日内再次使用", "Used again within 7 days of sign-up");
  return key;
}

function retentionText(count: number, rate: number | null, eligible: number, locale: AdminLocale): string {
  if (rate === null) return L(locale, "尚未到期", "Not due yet");
  return fmtNum(count) + " / " + fmtNum(eligible) + " · " + fmtPercent(rate);
}

// Growth API rates are already expressed as percentages (0–100), unlike
// ratios computed on the client such as the funnel step-over-step share.
function fmtPercent(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "–";
  return value.toFixed(digits) + "%";
}

export function GrowthView() {
  const { locale } = useLocale();
  const filter = useRangeFilter();
  const { data, loading, error, reload } = useAdminQuery<GrowthReport>("growth", filter.params);
  const landingRows = data?.landings ?? [];

  const series = data?.series ?? [];
  const metrics = data?.metrics;
  const previous = data?.previous;
  const kpiClass = "fc-grid-kpi" + (loading ? " fc-refreshing" : "");
  const funnelItems = (data?.funnel?.steps ?? []).map((step, index, steps) => {
    const prev = index > 0 ? steps[index - 1].value : null;
    const ratio = index === 0 ? 1 : prev && prev > 0 ? step.value / prev : 0;
    return {
      key: step.key,
      label: funnelLabel(step.key, locale),
      value: step.value,
      secondary: index === 0 ? L(locale, "起点", "Start") : L(locale, "较上一步 ", "from prior step ") + fmtRatio(ratio),
    };
  });

  return (
    <>
      <PageHeader
        title={L(locale, "增长分析", "Growth")}
        description={L(locale, "从首访渠道到使用、注册和回访的完整转化路径。匿名访客标识只以哈希形式保存，不保存原始 IP 或设备标识。", "The conversion path from first-touch channel to use, sign-up, and return visits. Anonymous visitor identifiers are stored as hashes; raw IPs and device identifiers are not stored.")}
      />
      <div className="fc-content">
        {loading && !data ? <LoadingGrid cards={8} rows={4} locale={locale} /> : error && !data ? (
          <AdminErrorState error={error} onRetry={reload} locale={locale} />
        ) : data && metrics ? (
          <>
            <Note>
              {L(locale, "可查统计始于 ", "Available data since ")}{formatStart(data.trackingStart, locale)}
              {" · "}{L(locale, "数据更新于 ", "Updated ")}{fmtDateTime(data.generatedAt)}
              {" · "}{L(locale, "原始明细保留 " + data.detailRetentionDays + " 天", "Raw detail is retained for " + data.detailRetentionDays + " days")}
            </Note>
            {!data.dataAvailable ? (
              <EmptyState>
                {data.unavailableReasons?.some((reason) => /missing|partial|detail|legacy/.test(reason)) ? (
                  L(locale, "所选时间范围中有日期缺少完整明细或可信的每日汇总，无法确认统计，因此不展示数据。请选择数据完整的日期范围，或先恢复数据并重新汇总。", "Some days in this range have no complete detail or trusted daily summary, so the statistics cannot be confirmed and are hidden. Choose a fully covered range, or restore the data and run the rollup again.")
                ) : (
                  L(locale, "所选时间范围早于可信的采集起点，或无法确认全部时间的采集起点，因此不展示统计数据。请选择采集开始后的日期范围。", "This range starts before a trustworthy collection start, or the all-time start cannot be confirmed, so statistics are hidden. Choose a range that begins after collection started.")
                )}
              </EmptyState>
            ) : (
            <>
            {!data.liveDetail ? (
              <Note>
                {L(
                  locale,
                  "所选区间超出近 90 天，访客和会话按日去重后累加。选择近 90 天内的日期可查看增长漏斗。",
                  "This range includes older daily summaries. Visitor and session totals add up daily counts. Choose dates within the last 90 days to see the funnel.",
                )}
              </Note>
            ) : null}
            {metrics.copyVisitors === null || metrics.activatedUsers === null ? (
              <Note>{L(locale, "部分旧汇总缺少每日复制访客数或注册日激活数据，无法计算的指标留空。", "Some older summaries lack daily copy visitors or activation by sign-up date. Unavailable metrics are left blank.")}</Note>
            ) : null}
            <div className={kpiClass}>
              <KpiCard
                label={data.liveDetail ? L(locale, "独立访客", "Unique visitors") : L(locale, "每日访客合计", "Sum of daily visitors")}
                value={fmtNum(metrics.visitors)}
                hint={L(locale, "新访客 " + fmtNum(metrics.newVisitors) + " · 回访 " + fmtNum(metrics.returningVisitors), "New " + fmtNum(metrics.newVisitors) + " · returning " + fmtNum(metrics.returningVisitors))}
                title={data.visitorBasis === "unique" ? L(locale, "区间内整体去重", "Distinct across the range") : L(locale, "按日去重后累加", "Sum of daily distinct counts")}
                current={metrics.visitors}
                previous={previous?.visitors}
                locale={locale}
                series={series.map((point) => point.visitors)}
                color="var(--ad-blue)"
              />
              <KpiCard
                label={L(locale, "页面浏览", "Page views")}
                value={fmtNum(metrics.pageViews)}
                hint={L(locale, "人均 " + fmtNum(metrics.visitors > 0 ? metrics.pageViews / metrics.visitors : 0) + " 页", fmtNum(metrics.visitors > 0 ? metrics.pageViews / metrics.visitors : 0) + " per visitor")}
                current={metrics.pageViews}
                previous={previous?.pageViews}
                locale={locale}
                series={series.map((point) => point.pv)}
                color="var(--ad-purple)"
              />
              <KpiCard
                label={L(locale, "访问会话", "Sessions")}
                value={fmtNum(metrics.sessions)}
                hint={L(locale, "累计参与 " + fmtDuration(metrics.engagedMs, locale), "Total engaged " + fmtDuration(metrics.engagedMs, locale))}
                current={metrics.sessions}
                previous={previous?.sessions}
                locale={locale}
                series={series.map((point) => point.sessions)}
                color="var(--ad-teal)"
              />
              <KpiCard
                label={L(locale, "有效使用", "Effective uses")}
                value={fmtNum(metrics.effectiveWebCopies)}
                hint={L(locale, "原始复制 " + fmtNum(metrics.webCopies) + " · 复制访客 " + fmtNum(metrics.copyVisitors), "Raw copies " + fmtNum(metrics.webCopies) + " · copy visitors " + fmtNum(metrics.copyVisitors))}
                current={metrics.effectiveWebCopies}
                previous={previous?.effectiveWebCopies}
                locale={locale}
                series={series.map((point) => point.effectiveCopies)}
                color="var(--ad-green)"
              />
              <KpiCard
                label={L(locale, "复制转化率", "Copy conversion")}
                value={fmtPercent(metrics.copyRate)}
                hint={data.liveDetail
                  ? L(locale, "有网页复制的访客占比，按区间去重", "Share of unique visitors who copied a prompt on the web")
                  : L(locale, "每日复制访客合计 / 每日访客合计", "Sum of daily copy visitors / sum of daily visitors")}
                locale={locale}
              />
              <KpiCard
                label={L(locale, "注册用户", "Sign-ups")}
                value={fmtNum(metrics.signups)}
                hint={
                  metrics.registeredAfterCore !== undefined
                    ? L(locale, "先使用后注册 " + fmtNum(metrics.registeredAfterCore) + " · 转化率 " + fmtPercent(metrics.signupRate), fmtNum(metrics.registeredAfterCore) + " used before signing up · " + fmtPercent(metrics.signupRate) + " of visitors")
                    : L(locale, "注册转化率 " + fmtPercent(metrics.signupRate), fmtPercent(metrics.signupRate) + " of visitors")
                }
                current={metrics.signups}
                previous={previous?.signups}
                locale={locale}
                series={series.map((point) => point.signups)}
                color="var(--ad-amber)"
              />
              <KpiCard
                label={L(locale, "7 日内激活", "Activated in 7 days")}
                value={fmtNum(metrics.activatedUsers)}
                hint={L(locale, "占所选期间注册人数的 ", "Share of sign-ups in this period ") + fmtRatio(metrics.signups && metrics.activatedUsers !== null ? metrics.activatedUsers / metrics.signups : null)}
                locale={locale}
                series={series.map((point) => point.activatedUsers)}
                color="var(--ad-pink)"
              />
              <KpiCard
                label={L(locale, "人均参与时长", "Engaged time per visitor")}
                value={metrics.visitors > 0 ? fmtDuration(metrics.engagedMs / metrics.visitors, locale) : "–"}
                hint={L(locale, "前台可见时间，累计 " + fmtDuration(metrics.engagedMs, locale), "Foreground visible time, " + fmtDuration(metrics.engagedMs, locale) + " total")}
                locale={locale}
              />
            </div>

            <Card
              title={L(locale, "每日趋势", "Daily trend")}
              subtitle={L(locale, "按北京时间自然日统计；独立访客按日内去重", "Beijing calendar days; visitors are distinct within each day")}
            >
              <LineChart
                labels={series.map((point) => point.date)}
                statuses={series.map((point) => !data.trackingStart || point.date < data.trackingStart ? "uncollected" : "collected")}
                series={[
                  { key: "visitors", label: L(locale, "独立访客", "Visitors"), color: "var(--ad-blue)", values: series.map((point) => point.visitors) },
                  { key: "effective", label: L(locale, "有效使用", "Effective uses"), color: "var(--ad-green)", values: series.map((point) => point.effectiveCopies) },
                  { key: "signups", label: L(locale, "注册", "Sign-ups"), color: "var(--ad-amber)", values: series.map((point) => point.signups) },
                ]}
                emptyLabel={L(locale, "所选时间范围暂无趋势数据", "No trend data in this range")}
                uncollectedLabel={L(locale, "该日尚未开始采集", "Not collected yet")}
                ariaLabel={L(locale, "增长每日趋势", "Daily growth trend")}
              />
            </Card>

            <div className="fc-two-col">
              <Card
                title={L(locale, "增长漏斗", "Growth funnel")}
                subtitle={data.funnel?.exact
                  ? L(locale, "按访客去重，依次统计访问、核心动作、注册和激活。核心动作包括有效网页复制、导出提示词和复制链接。", "Each visitor counts once per step, in order. Core actions include effective web copies, prompt exports, and copied links.")
                  : L(locale, "仅近 90 天实时明细可计算精确漏斗", "The exact funnel is available only within the live 90-day detail window")}
              >
                {data.funnel ? (
                  <BarList items={funnelItems} emptyLabel={L(locale, "暂无漏斗数据", "No funnel data")} />
                ) : (
                  <EmptyState>{L(locale, "历史汇总区间不计算精确漏斗。选择最近 90 天内的日期范围即可查看。", "Historical aggregate ranges do not compute the exact funnel. Choose a range within the last 90 days to view it.")}</EmptyState>
                )}
              </Card>
              <Card
                title={L(locale, "关键行为事件", "Key behavior events")}
                subtitle={L(locale, "按事件次数排序", "Sorted by event count")}
              >
                {data.keyEvents.events.length === 0 ? (
                  <EmptyState>{L(locale, "所选时间范围暂无关键行为事件", "No key behavior events in this range")}</EmptyState>
                ) : (
                  <BarList
                    ranked
                    items={data.keyEvents.events.map((event) => ({
                      key: event.name,
                      label: labelFor(EVENT_LABELS, event.name, locale),
                      value: event.count,
                      title: event.name,
                    }))}
                    emptyLabel={L(locale, "所选时间范围暂无关键行为事件", "No key behavior events in this range")}
                  />
                )}
              </Card>
            </div>

            <Card
              title={L(locale, "渠道分析", "Channel analysis")}
              subtitle={data.liveDetail
                ? L(locale, "按首访渠道分组，访客和复制访客在所选区间内去重。", "Grouped by first-touch channel. Visitors and copy visitors are counted once per period.")
                : L(locale, "按首访渠道分组，访客和复制访客按日去重后累加。", "Grouped by first-touch channel. Visitor counts are sums of daily unique counts.")}
            >
              {data.channels.length === 0 ? <EmptyState>{L(locale, "所选时间范围暂无渠道数据", "No channel data in this range")}</EmptyState> : (
                <Table>
                  <thead>
                    <tr>
                      <th scope="col">{L(locale, "渠道", "Channel")}</th>
                      <th scope="col" className="fc-num">{L(locale, "访客", "Visitors")}</th>
                      <th scope="col" className="fc-num">{L(locale, "新访客", "New")}</th>
                      <th scope="col" className="fc-num">{L(locale, "回访访客", "Returning")}</th>
                      <th scope="col" className="fc-num">{L(locale, "会话", "Sessions")}</th>
                      <th scope="col" className="fc-num">{L(locale, "页面浏览", "Page views")}</th>
                      <th scope="col" className="fc-num">{L(locale, "有效复制", "Effective copies")}</th>
                      <th scope="col" className="fc-num">{L(locale, "复制访客", "Copy visitors")}</th>
                      <th scope="col" className="fc-num">{L(locale, "复制转化率", "Copy conversion")}</th>
                      <th scope="col" className="fc-num">{L(locale, "注册", "Sign-ups")}</th>
                      <th scope="col" className="fc-num">{L(locale, "注册转化率", "Sign-up conversion")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.channels.map((row) => (
                      <tr key={row.channel}>
                        <td className="fc-cell-main"><strong>{channelName(row.channel, locale)}</strong></td>
                        <td className="fc-num">{fmtNum(row.visitors)}</td>
                        <td className="fc-num">{fmtNum(row.newVisitors)}</td>
                        <td className="fc-num">{fmtNum(row.returningVisitors)}</td>
                        <td className="fc-num">{fmtNum(row.sessions)}</td>
                        <td className="fc-num">{fmtNum(row.pageViews)}</td>
                        <td className="fc-num">{fmtNum(row.effectiveCopies)}</td>
                        <td className="fc-num">{fmtNum(row.copyVisitors)}</td>
                        <td className="fc-num">{fmtPercent(row.copyRate)}</td>
                        <td className="fc-num">{fmtNum(row.signups)}</td>
                        <td className="fc-num">{fmtPercent(row.signupRate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card>

            <div className="fc-two-col">
              <Card
                title={L(locale, "活动与来源", "Campaigns and sources")}
                subtitle={L(locale, "只记录白名单 UTM 字段；点击 ID 只记录类型，不保存原值", "Only allowlisted UTM fields are recorded; click IDs are stored as a type only, never their values")}
              >
                {data.campaigns.length === 0 ? <EmptyState>{L(locale, "所选时间范围暂无 UTM 归因数据", "No UTM attribution data in this range")}</EmptyState> : (
                  <div className="fc-table-wrap">
                    <table className="fc-table">
                      <thead>
                        <tr>
                          <th scope="col">{L(locale, "渠道", "Channel")}</th>
                          <th scope="col">{L(locale, "来源", "Source")}</th>
                          <th scope="col">{L(locale, "媒介", "Medium")}</th>
                          <th scope="col">{L(locale, "活动", "Campaign")}</th>
                          <th scope="col" className="fc-num">{L(locale, "访客", "Visitors")}</th>
                          <th scope="col" className="fc-num">{L(locale, "有效复制", "Effective copies")}</th>
                          <th scope="col" className="fc-num">{L(locale, "注册", "Sign-ups")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.campaigns.map((row, index) => (
                          <tr key={[row.channel, row.source, row.medium, row.campaign, index].join("|")}>
                            <td className="fc-cell-main"><strong>{channelName(row.channel, locale)}</strong></td>
                            <td>{row.source || "–"}</td>
                            <td>{row.medium || "–"}</td>
                            <td>{row.campaign || "–"}</td>
                            <td className="fc-num">{fmtNum(row.visitors)}</td>
                            <td className="fc-num">{fmtNum(row.effectiveCopies)}</td>
                            <td className="fc-num">{fmtNum(row.signups)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
              <Card
                title={L(locale, "落地页", "Landing pages")}
                subtitle={L(locale, "访客首次进入的页面与首访渠道", "The first page a visitor entered and their first-touch channel")}
              >
                {!data.landingHistoryComplete ? (
                  <Note>{L(locale, "部分旧汇总按设备和语言拆分，无法可靠合并访客数；页面浏览仍按汇总合计，访客数留空。", "Some older summaries split visitors by device and language, so visitors cannot be merged reliably. Page views still add up from the summaries; visitors are left blank.")}</Note>
                ) : null}
                {landingRows.length === 0 ? <EmptyState>{L(locale, "所选时间范围暂无落地页数据", "No landing page data in this range")}</EmptyState> : (
                  <div className="fc-table-wrap">
                    <table className="fc-table">
                      <thead>
                        <tr>
                          <th scope="col">{L(locale, "渠道", "Channel")}</th>
                          <th scope="col">{L(locale, "落地页", "Landing page")}</th>
                          <th scope="col" className="fc-num">{L(locale, "访客", "Visitors")}</th>
                          <th scope="col" className="fc-num">{L(locale, "新访客", "New")}</th>
                          <th scope="col" className="fc-num">{L(locale, "页面浏览", "Page views")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {landingRows.map((row) => (
                          <tr key={row.channel + "|" + row.landing}>
                            <td className="fc-cell-main"><strong>{channelName(row.channel, locale)}</strong></td>
                            <td>{row.landing}</td>
                            <td className="fc-num">{fmtNum(row.visitors)}</td>
                            <td className="fc-num">{fmtNum(row.newVisitors)}</td>
                            <td className="fc-num">{fmtNum(row.pageViews)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>

            <Card
              title={L(locale, "账号事件", "Account events")}
              subtitle={L(locale, "注册、登录与退出记录；失败原因按枚举保存", "Registration, sign-in, and sign-out records; failure reasons are stored as enums")}
            >
              {data.keyEvents.accounts.length === 0 ? <EmptyState>{L(locale, "所选时间范围暂无账号事件", "No account events in this range")}</EmptyState> : (
                <Table>
                  <thead>
                    <tr>
                      <th scope="col">{L(locale, "动作", "Action")}</th>
                      <th scope="col">{L(locale, "方式", "Method")}</th>
                      <th scope="col">{L(locale, "结果", "Result")}</th>
                      <th scope="col">{L(locale, "原因", "Reason")}</th>
                      <th scope="col" className="fc-num">{L(locale, "次数", "Count")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.keyEvents.accounts.map((row, index) => (
                      <tr key={[row.action, row.method, row.success ? "1" : "0", row.failureReason, index].join("|")}>
                        <td className="fc-cell-main"><strong>{labelFor(ACCOUNT_ACTION_LABELS, row.action, locale)}</strong></td>
                        <td>{methodName(row.method, locale)}</td>
                        <td><Badge tone={row.success ? "success" : "danger"}>{row.success ? L(locale, "成功", "Success") : L(locale, "失败", "Failed")}</Badge></td>
                        <td>{row.success ? "–" : (FAILURE_LABELS[row.failureReason] ? labelFor(FAILURE_LABELS, row.failureReason, locale) : row.failureReason || "–")}</td>
                        <td className="fc-num">{fmtNum(row.count)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card>

            <Card
              title={L(locale, "注册周留存", "Weekly sign-up cohorts")}
              subtitle={L(locale, "按所选日期内的注册用户分组。注册后 7 天内首次有效复制、导出提示词或复制链接计为激活。回访和核心使用只统计已到观察日的用户，表中显示人数、到期人数和比例。", "Includes users who signed up in the selected range. An effective web copy, prompt export, or copied link within 7 days counts as activation. Return and core usage show the count, eligible users, and rate for each observation day.")}
            >
              {data.cohorts.length === 0 ? <EmptyState>{L(locale, "所选时间范围暂无注册人群数据", "No sign-up cohort data in this range")}</EmptyState> : (
                <div className="fc-table-wrap">
                  <table className="fc-table fc-table-xwide">
                    <thead>
                      <tr>
                        <th scope="col">{L(locale, "注册周（起始日）", "Sign-up week (start)")}</th>
                        <th scope="col">{L(locale, "首访渠道", "First-touch channel")}</th>
                        <th scope="col">{L(locale, "方式", "Method")}</th>
                        <th scope="col" className="fc-num">{L(locale, "注册人数", "Sign-ups")}</th>
                        <th scope="col" className="fc-num">{L(locale, "激活率", "Activation rate")}</th>
                        <th scope="col" className="fc-num">{L(locale, "D1 回访", "D1 return")}</th>
                        <th scope="col" className="fc-num">{L(locale, "D7 回访", "D7 return")}</th>
                        <th scope="col" className="fc-num">{L(locale, "D30 回访", "D30 return")}</th>
                        <th scope="col" className="fc-num">{L(locale, "D1 核心使用", "D1 core use")}</th>
                        <th scope="col" className="fc-num">{L(locale, "D7 核心使用", "D7 core use")}</th>
                        <th scope="col" className="fc-num">{L(locale, "D30 核心使用", "D30 core use")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.cohorts.map((row) => (
                        <tr key={row.cohortWeek + "|" + row.channel + "|" + row.method}>
                          <td>{row.cohortLabel}</td>
                          <td>{channelName(row.channel, locale)}</td>
                          <td>{methodName(row.method, locale)}</td>
                          <td className="fc-num">{fmtNum(row.size)}</td>
                          <td className="fc-num">{fmtPercent(row.activationRate)}</td>
                          <td className="fc-num">{retentionText(row.d1Users, row.d1Rate, row.d1Eligible, locale)}</td>
                          <td className="fc-num">{retentionText(row.d7Users, row.d7Rate, row.d7Eligible, locale)}</td>
                          <td className="fc-num">{retentionText(row.d30Users, row.d30Rate, row.d30Eligible, locale)}</td>
                          <td className="fc-num">{retentionText(row.d1Core, row.d1CoreRate, row.d1Eligible, locale)}</td>
                          <td className="fc-num">{retentionText(row.d7Core, row.d7CoreRate, row.d7Eligible, locale)}</td>
                          <td className="fc-num">{retentionText(row.d30Core, row.d30CoreRate, row.d30Eligible, locale)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
            </>
            )}
          </>
        ) : null}
      </div>
    </>
  );
}
