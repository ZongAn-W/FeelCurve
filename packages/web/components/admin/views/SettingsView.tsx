"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { changePassword, AuthApiError } from "@/lib/auth";
import { fmtBytes, fmtDateTime, fmtNum } from "@/lib/admin-format";
import { L } from "@/lib/admin-i18n";
import type { SystemResponse } from "@/lib/admin-types";
import { useAdminQuery } from "../hooks";
import { AdminErrorState, Badge, Card, LoadingGrid, Note, PageHeader } from "../ui";

function passwordError(code: string, locale: "zh" | "en"): string {
  if (code === "WEAK_PASSWORD") return L(locale, "新密码至少 12 位。", "New password must be at least 12 characters.");
  if (code === "PASSWORD_TOO_LONG") return L(locale, "新密码不能超过 72 位。", "New password cannot exceed 72 characters.");
  if (code === "INVALID_CREDENTIALS") return L(locale, "当前密码不正确。", "Current password is incorrect.");
  if (code === "TOO_MANY_ATTEMPTS") return L(locale, "尝试次数过多，请稍后再试。", "Too many attempts. Try again later.");
  if (code === "NETWORK_ERROR") return L(locale, "网络异常，请稍后重试。", "Network error. Try again later.");
  if (code === "UNAUTHENTICATED") return L(locale, "会话已失效，请重新登录。", "Session expired. Sign in again.");
  return L(locale, "修改密码失败（" + code + "）。", "Password change failed (" + code + ").");
}

export function SettingsView() {
  const { locale, toggleLocale } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { user, refresh, logout } = useAuth();
  const system = useAdminQuery<SystemResponse>("system");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setResult(null);
    if (next.length < 12) {
      setResult({ tone: "error", text: L(locale, "新密码至少 12 位。", "New password must be at least 12 characters.") });
      return;
    }
    if (next !== confirm) {
      setResult({ tone: "error", text: L(locale, "两次输入的新密码不一致。", "The new passwords do not match.") });
      return;
    }
    if (next === current) {
      setResult({ tone: "error", text: L(locale, "新密码不能与当前密码相同。", "The new password must differ from the current one.") });
      return;
    }
    setPending(true);
    try {
      await changePassword(current, next);
      setCurrent(""); setNext(""); setConfirm("");
      setResult({ tone: "ok", text: L(locale, "密码已修改。其他设备上的旧登录会话已全部失效，当前会话保持登录。", "Password changed. All older sessions on other devices were revoked; this session stays signed in.") });
      void refresh();
    } catch (err) {
      const code = err instanceof AuthApiError ? err.code : "NETWORK_ERROR";
      setResult({ tone: "error", text: passwordError(code, locale) });
    } finally {
      setPending(false);
    }
  }

  async function onLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try { await logout(); } catch { /* clear local view regardless */ }
    window.location.assign("/login");
  }

  const data = system.data;

  return (
    <>
      <PageHeader
        title={L(locale, "系统设置", "Settings")}
        description={L(locale, "管理员账号安全、统计口径与明细统计起始时间、保留策略和本地维护方式。", "Administrator account security, tracking start times, retention policy, and local maintenance.")}
      />
      <div className="fc-content">
        <div className="fc-two-col">
          <Card title={L(locale, "管理员账号", "Administrator account")}>
            <dl className="fc-kv">
              <dt>{L(locale, "登录 ID", "Login ID")}</dt><dd>{user?.email ?? "–"}</dd>
              <dt>{L(locale, "显示名称", "Display name")}</dt><dd>{user?.name || "–"}</dd>
              <dt>{L(locale, "角色", "Role")}</dt><dd><Badge tone="accent">{L(locale, "管理员", "Administrator")}</Badge></dd>
              <dt>{L(locale, "密码登录", "Password sign-in")}</dt><dd>{user?.hasPassword ? L(locale, "已启用", "Enabled") : L(locale, "未设置", "Not set")}</dd>
              <dt>{L(locale, "GitHub 关联", "GitHub linked")}</dt><dd>{user?.github ? L(locale, "已关联", "Linked") : L(locale, "未关联", "Not linked")}</dd>
            </dl>
            <div className="fc-btn-row">
              <button type="button" className="fc-btn fc-btn-ghost" onClick={toggleTheme}>{theme === "dark" ? L(locale, "切换到浅色模式", "Switch to light mode") : L(locale, "切换到深色模式", "Switch to dark mode")}</button>
              <button type="button" className="fc-btn fc-btn-ghost" onClick={toggleLocale}>{locale === "zh" ? "Switch to English" : "切换到中文"}</button>
              <button type="button" className="fc-btn fc-btn-danger" onClick={onLogout} disabled={signingOut}>{signingOut ? L(locale, "正在退出", "Signing out") : L(locale, "安全退出", "Sign out")}</button>
            </div>
          </Card>
          <Card title={L(locale, "修改管理员密码", "Change admin password")} subtitle={L(locale, "修改后旧 JWT 会话因版本号变化立即失效，仅当前浏览器获得新会话。密码使用 bcrypt 哈希保存。", "Changing the password bumps the session version so older JWT sessions stop working immediately; only this browser receives a new session. Passwords are stored as bcrypt hashes.")}>
            <form className="fc-password-form" onSubmit={onSubmit} autoComplete="off">
              <label className="fc-field">
                <span>{L(locale, "当前密码", "Current password")}</span>
                <input className="fc-input" type="password" value={current} onChange={(event) => setCurrent(event.target.value)} required autoComplete="current-password" maxLength={128} />
              </label>
              <label className="fc-field">
                <span>{L(locale, "新密码（至少 12 位）", "New password (12+ characters)")}</span>
                <input className="fc-input" type="password" value={next} onChange={(event) => setNext(event.target.value)} required minLength={12} maxLength={72} autoComplete="new-password" />
              </label>
              <label className="fc-field">
                <span>{L(locale, "确认新密码", "Confirm new password")}</span>
                <input className="fc-input" type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required minLength={12} maxLength={72} autoComplete="new-password" />
              </label>
              <div className="fc-field-actions">
                <button type="submit" className="fc-btn fc-btn-primary" disabled={pending}>{pending ? L(locale, "正在保存", "Saving") : L(locale, "修改密码", "Change password")}</button>
                {result ? <span role="status" className={result.tone === "ok" ? "fc-msg fc-msg-ok" : "fc-msg fc-msg-error"}>{result.text}</span> : null}
              </div>
            </form>
            <Note>{L(locale, "忘记密码时，请在服务器上使用仓库内的管理员脚本重置密码（会同时撤销全部旧会话）：node packages/api/scripts/admin-account.cjs reset-password --email <管理员登录 ID>。该命令只在服务器本机执行，不要在任何公开渠道粘贴密码。", "If the password is lost, reset it on the server with the repository script (this also revokes every old session): node packages/api/scripts/admin-account.cjs reset-password --email <admin login ID>. Run it only on the server and never paste the password into a public channel.")}</Note>
          </Card>
        </div>
        <Card title={L(locale, "统计起始与明细覆盖", "Tracking start and detail coverage")} subtitle={L(locale, "历史汇总来自原有 PromptCopy / McpPromptUse，保留并展示总量；明细从下列时间开始准确采集，之前的时间标为未采集。", "Historical totals come from the existing PromptCopy and McpPromptUse counters and stay intact. Detail rows are accurate from the times below; earlier periods are marked as not collected.")}>
          {system.loading && !data ? <LoadingGrid cards={0} rows={4} locale={locale} /> : system.error && !data ? (
            <AdminErrorState error={system.error} onRetry={system.reload} locale={locale} />
          ) : data ? (
            <>
              <div className="fc-info-grid">
                <div className="fc-info-cell"><div className="label">{L(locale, "明细统计正式起始（最早事件）", "Detail tracking start (first event)")}</div><div className="value" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDateTime(data.starts.trackingStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "使用事件起始", "Usage events since")}</div><div className="value" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDateTime(data.starts.usageDetailStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "页面访问起始", "Page views since")}</div><div className="value" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDateTime(data.starts.pageViewDetailStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "MCP 调用起始", "MCP calls since")}</div><div className="value" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDateTime(data.starts.mcpCallDetailStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "最早账号注册时间", "First account registered")}</div><div className="value" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDateTime(data.starts.registeredSince)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "数据库大小（SQLite）", "Database size (SQLite)")}</div><div className="value" style={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtBytes(data.database.sizeBytes)}</div></div>
              </div>
              <div className="fc-table-wrap fc-mt">
                <table className="fc-table fc-mini-table">
                  <thead><tr><th>{L(locale, "明细表", "Detail table")}</th><th className="fc-num">{L(locale, "行数", "Rows")}</th><th>{L(locale, "最早记录", "Oldest row")}</th></tr></thead>
                  <tbody>
                    <tr><td>{L(locale, "使用事件 UsageEvent", "Usage events (UsageEvent)")}</td><td className="fc-num">{fmtNum(data.counts.usageEvents)}</td><td>{fmtDateTime(data.oldest.usageEvent)}</td></tr>
                    <tr><td>{L(locale, "页面访问 PageViewEvent", "Page views (PageViewEvent)")}</td><td className="fc-num">{fmtNum(data.counts.pageViewEvents)}</td><td>{fmtDateTime(data.oldest.pageViewEvent)}</td></tr>
                    <tr><td>{L(locale, "访问会话 VisitSession", "Visit sessions (VisitSession)")}</td><td className="fc-num">{fmtNum(data.counts.visitSessions)}</td><td>–</td></tr>
                    <tr><td>{L(locale, "MCP 调用 McpCallEvent", "MCP calls (McpCallEvent)")}</td><td className="fc-num">{fmtNum(data.counts.mcpCallEvents)}</td><td>{fmtDateTime(data.oldest.mcpCallEvent)}</td></tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </Card>
        {data ? (
          <Card title={L(locale, "数据保留与维护", "Retention and maintenance")}>
            <dl className="fc-kv">
              <dt>{L(locale, "使用事件明细", "Usage event details")}</dt><dd>{L(locale, "保留 90 天，之后进入待清理统计", "Keep 90 days; older rows are counted as pending prune")}</dd>
              <dt>{L(locale, "页面访问明细", "Page view details")}</dt><dd>{L(locale, "保留 90 天", "Keep 90 days")}</dd>
              <dt>{L(locale, "MCP 调用明细", "MCP call details")}</dt><dd>{L(locale, "保留 90 天", "Keep 90 days")}</dd>
              <dt>{L(locale, "每日匿名汇总", "Daily anonymous aggregates")}</dt><dd>{L(locale, "保留在 PromptCopy、McpPromptUse 与每日汇总中，不随明细清理丢失", "Kept in the PromptCopy and McpPromptUse counters and daily aggregates, never lost when details are pruned")}</dd>
              <dt>{L(locale, "自动清理", "Automatic pruning")}</dt><dd>{data.retention.automaticPrune ? L(locale, "已开启，按服务器定时任务执行", "Enabled by the server timer") : L(locale, "未开启。可由服务器定时任务执行，后台不会自动或一键清空数据。", "Off. The server timer can run maintenance; the dashboard never wipes data automatically or with one click.")}</dd>
              <dt>{L(locale, "待清理行数", "Rows pending prune")}</dt><dd>{L(locale, "使用 " + fmtNum(data.retention.pendingPrune.usageEvents) + " · 页面 " + fmtNum(data.retention.pendingPrune.pageViewEvents) + " · MCP " + fmtNum(data.retention.pendingPrune.mcpCallEvents), "Usage " + fmtNum(data.retention.pendingPrune.usageEvents) + " · page " + fmtNum(data.retention.pendingPrune.pageViewEvents) + " · MCP " + fmtNum(data.retention.pendingPrune.mcpCallEvents))}</dd>
            </dl>
            <Note>{L(locale, "维护方式：服务器可用 deploy/feelcurve-analytics-maintenance.timer 每日运行，脚本会先补齐并校验汇总，再清理超过 90 天的明细。也可运行 node packages/api/scripts/analytics-maintenance.cjs 做只读检查，清理前请先做 SQLite 在线备份。", "Maintenance: deploy/feelcurve-analytics-maintenance.timer runs daily on the server. The script verifies rollup coverage first, then removes detail rows older than 90 days. For a read-only report, run node packages/api/scripts/analytics-maintenance.cjs. Take an online SQLite backup before pruning.")}</Note>
            <p className="fc-muted">{L(locale, "数据更新于 ", "Data updated ")}{fmtDateTime(data.updatedAt)} · {L(locale, "北京时间 UTC+8，数据库保存 UTC", "Beijing time UTC+8; timestamps stored in UTC")}</p>
          </Card>
        ) : null}
      </div>
    </>
  );
}
