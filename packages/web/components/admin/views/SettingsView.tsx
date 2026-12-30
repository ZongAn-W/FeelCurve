"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { updatePassword, AuthApiError } from "@/lib/auth";
import { fmtBytes, fmtDateTime, fmtNum } from "@/lib/admin-format";
import { L } from "@/lib/admin-i18n";
import type { SystemResponse } from "@/lib/admin-types";
import { useAdminSignOut } from "../AdminShell";
import { useAdminQuery } from "../hooks";
import { AdminErrorState, Badge, Card, LoadingGrid, Note, PageHeader } from "../ui";

function passwordError(code: string, locale: "zh" | "en"): string {
  if (code === "WEAK_PASSWORD") return L(locale, "新密码至少 12 位。", "New password must be at least 12 characters.");
  if (code === "PASSWORD_TOO_LONG") return L(locale, "新密码不能超过 72 位。", "New password cannot exceed 72 characters.");
  if (code === "INVALID_CURRENT_PASSWORD" || code === "INVALID_CREDENTIALS") return L(locale, "当前密码不正确。", "The current password is incorrect.");
  if (code === "CURRENT_PASSWORD_REQUIRED") return L(locale, "请先输入当前密码。", "Enter your current password first.");
  if (code === "PASSWORD_MISMATCH") return L(locale, "两次输入的新密码不一致。", "The new passwords do not match.");
  if (code === "PASSWORD_UNCHANGED") return L(locale, "新密码不能与当前密码相同。", "The new password must differ from the current one.");
  if (code === "TOO_MANY_ATTEMPTS") return L(locale, "尝试次数过多，请稍后再试。", "Too many attempts. Try again later.");
  if (code === "NETWORK_ERROR") return L(locale, "网络异常，请稍后重试。", "Network error. Try again later.");
  if (code === "UNAUTHENTICATED") return L(locale, "会话已失效，请重新登录。", "Session expired. Sign in again.");
  return L(locale, "密码未能保存，请稍后重试。", "We couldn’t save your password. Try again later.");
}

export function SettingsView() {
  const { locale, toggleLocale } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const { user, refresh } = useAuth();
  const { signOut, pending: signingOut } = useAdminSignOut();
  const hasPassword = Boolean(user?.hasPassword);
  const system = useAdminQuery<SystemResponse>("system");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: true } | { ok: false; code: string } | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending || signingOut) return;
    setResult(null);
    if (next.length < 12) {
      setResult({ ok: false, code: "WEAK_PASSWORD" });
      return;
    }
    if (next !== confirm) {
      setResult({ ok: false, code: "PASSWORD_MISMATCH" });
      return;
    }
    if (hasPassword && next === current) {
      setResult({ ok: false, code: "PASSWORD_UNCHANGED" });
      return;
    }
    setPending(true);
    try {
      await updatePassword({ currentPassword: hasPassword ? current : undefined, newPassword: next });
      setCurrent(""); setNext(""); setConfirm("");
      setResult({ ok: true });
      await refresh();
    } catch (err) {
      const code = err instanceof AuthApiError ? err.code : "NETWORK_ERROR";
      setResult({ ok: false, code });
    } finally {
      setPending(false);
    }
  }

  const data = system.data;
  const queue = data?.retention.pendingPrune;
  const lastRun = data?.retention.lastRun;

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
              <button type="button" className="fc-btn fc-btn-danger" onClick={signOut} disabled={signingOut || pending}>{signingOut ? L(locale, "正在退出", "Signing out") : L(locale, "安全退出", "Sign out")}</button>
            </div>
          </Card>
          <Card
            title={hasPassword ? L(locale, "修改管理员密码", "Change admin password") : L(locale, "设置管理员密码", "Set admin password")}
            subtitle={L(locale, "保存后，当前浏览器保持登录，其他会话立即失效。", "Saving your password signs you out of all other sessions. This browser stays signed in.")}
          >
            <form className="fc-password-form" onSubmit={onSubmit} autoComplete="off">
              {hasPassword && (
                <label className="fc-field" style={{ gridColumn: "1 / -1" }}>
                  <span>{L(locale, "当前密码", "Current password")}</span>
                  <input className="fc-input" type="password" value={current} onChange={(event) => setCurrent(event.target.value)} required autoComplete="current-password" maxLength={200} />
                </label>
              )}
              <label className="fc-field">
                <span>{L(locale, "新密码（至少 12 位）", "New password (12+ characters)")}</span>
                <input className="fc-input" type="password" value={next} onChange={(event) => setNext(event.target.value)} required minLength={12} maxLength={72} autoComplete="new-password" />
              </label>
              <label className="fc-field">
                <span>{L(locale, "确认新密码", "Confirm new password")}</span>
                <input className="fc-input" type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required minLength={12} maxLength={72} autoComplete="new-password" />
              </label>
              <div className="fc-field-actions">
                <button type="submit" className="fc-btn fc-btn-primary" disabled={pending || signingOut}>
                  {pending ? L(locale, "正在保存", "Saving") : hasPassword ? L(locale, "修改密码", "Change password") : L(locale, "设置密码", "Set password")}
                </button>
                {result && (
                  <span role="status" className={result.ok ? "fc-msg fc-msg-ok" : "fc-msg fc-msg-error"}>
                    {result.ok ? L(locale, "密码已保存，其他会话已退出。", "Password saved. All other sessions were signed out.") : passwordError(result.code, locale)}
                  </span>
                )}
              </div>
            </form>
            <details className="fc-details">
              <summary>{L(locale, "忘记密码时如何重置", "How to reset a forgotten password")}</summary>
              <Note>{L(locale, "在服务器的 API 工作目录运行以下命令。先核对数据库，替换示例邮箱，并指定一个尚不存在的私有文件。重置会让所有会话失效。", "Run this in the API working directory on the server. Check the database, replace the example email, and choose a new private file. Resetting the password ends all sessions.")}</Note>
              <Note><code style={{ overflowWrap: "anywhere" }}>node scripts/admin-account.cjs reset-password --email admin@example.com --out ~/.feelcurve/admin-reset.json</code></Note>
              <Note>{L(locale, "将新密码存入密码管理器后，删除临时文件。", "Save the new password in a password manager, then delete the temporary file.")}</Note>
            </details>
          </Card>
        </div>
        <Card title={L(locale, "明细覆盖范围", "Available records")} subtitle={L(locale, "下方显示当前保留的最早记录。清理过期明细后，最早时间会随之变化，累计使用次数仍会保留。", "These dates show the oldest records still available. They change as older records expire. Cumulative usage counts are retained.")}>
          {system.loading && !data ? <LoadingGrid cards={0} rows={4} locale={locale} /> : system.error && !data ? (
            <AdminErrorState error={system.error} onRetry={system.reload} locale={locale} />
          ) : data ? (
            <>
              <div className="fc-info-grid">
                <div className="fc-info-cell"><div className="label">{L(locale, "最早保留的访问、使用或调用", "Oldest retained visit, use, or call")}</div><div className="value" style={{ fontSize: 13 }}>{fmtDateTime(data.starts.trackingStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "使用事件起始", "Usage events since")}</div><div className="value" style={{ fontSize: 13 }}>{fmtDateTime(data.starts.usageDetailStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "页面访问起始", "Page views since")}</div><div className="value" style={{ fontSize: 13 }}>{fmtDateTime(data.starts.pageViewDetailStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "MCP 调用起始", "MCP calls since")}</div><div className="value" style={{ fontSize: 13 }}>{fmtDateTime(data.starts.mcpCallDetailStartAt)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "最早账号注册时间", "First account registered")}</div><div className="value" style={{ fontSize: 13 }}>{fmtDateTime(data.starts.registeredSince)}</div></div>
                <div className="fc-info-cell"><div className="label">{L(locale, "数据库大小（SQLite）", "Database size (SQLite)")}</div><div className="value" style={{ fontSize: 13 }}>{fmtBytes(data.database.sizeBytes)}</div></div>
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
        {data && queue ? (
          <Card title={L(locale, "数据保留与维护", "Retention and maintenance")}>
            <dl className="fc-kv">
              <dt>{L(locale, "明细保留范围", "Detail retention")}</dt><dd>{L(locale, "含今天在内的最近 " + data.retention.usageDetailDays + " 天，按北京时间统计", "Last " + data.retention.usageDetailDays + " days including today, in Beijing time")}</dd>
              <dt>{L(locale, "累计使用次数和每日匿名汇总", "Cumulative usage and daily anonymous totals")}</dt><dd>{L(locale, "长期保留", "Retained after cleanup")}</dd>
              <dt>{L(locale, "定时清理配置", "Scheduled cleanup setting")}</dt>
              <dd>{data.retention.automaticPrune ? L(locale, "已启用", "Enabled") : L(locale, "未启用", "Disabled")}</dd>
              <dt>{L(locale, "最近一次成功清理", "Last successful cleanup")}</dt>
              <dd>{lastRun ? fmtDateTime(lastRun.finishedAt) + " · " + L(locale, "删除 " + fmtNum(lastRun.removed) + " 行", fmtNum(lastRun.removed) + " rows removed") : L(locale, "暂无记录", "No recorded run")}</dd>
            </dl>
            <Note>{L(locale, "定时清理配置来自 API 环境变量。请查看服务器任务日志，确认定时任务实际运行情况。", "The scheduling setting comes from the API environment. Check the server logs to verify that the scheduled task ran.")}</Note>
            <h3 className="fc-subtitle fc-mt">{L(locale, "待清理行数", "Rows awaiting cleanup")}</h3>
            <div className="fc-info-grid">
              {([
                [L(locale, "使用记录", "Usage events"), queue.usageEvents],
                [L(locale, "页面访问", "Page views"), queue.pageViewEvents],
                [L(locale, "MCP 调用", "MCP calls"), queue.mcpCallEvents],
                [L(locale, "访问会话", "Visit sessions"), queue.visitSessions],
                [L(locale, "增长事件", "Growth events"), queue.growthEvents],
                [L(locale, "账号事件", "Account events"), queue.accountEvents],
                [L(locale, "访客归因", "Visitor attribution"), queue.visitorAttribution],
                [L(locale, "注册归因", "Sign-up attribution"), queue.userAttribution],
              ] as const).map(([label, count]) => (
                <div key={label} className="fc-info-cell"><div className="label">{label}</div><div className="value">{fmtNum(count)}</div></div>
              ))}
            </div>
            <Note>{L(locale, "在服务器的 API 工作目录运行 ", "In the API working directory on the server, run ")}<code>node scripts/analytics-maintenance.cjs</code>{L(locale, " 查看只读报告。清理前请先做 SQLite 在线备份。", " to view a read-only report. Make an online SQLite backup before cleanup.")}</Note>
            <p className="fc-muted">{L(locale, "数据更新于 ", "Data updated ")}{fmtDateTime(data.updatedAt)} · {L(locale, "北京时间 UTC+8，数据库保存 UTC", "Beijing time UTC+8; timestamps stored in UTC")}</p>
          </Card>
        ) : null}
      </div>
    </>
  );
}
