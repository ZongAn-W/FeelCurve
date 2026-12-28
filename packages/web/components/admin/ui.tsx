"use client";

import type { ReactNode } from "react";
import type { AdminApiError } from "@/lib/admin-api";
import type { AdminLocale } from "@/lib/admin-i18n";
import { DEDUP_LABELS, L, pick } from "@/lib/admin-i18n";
import { deltaOf, fmtNum } from "@/lib/admin-format";
import { Sparkline } from "./Charts";

export function PageHeader({ title, description, children }: { title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <div className="fc-page-head">
      <div className="fc-page-head-text">
        <h2 className="fc-page-title">{title}</h2>
        {description ? <div className="fc-page-desc">{description}</div> : null}
      </div>
      {children ? <div className="fc-page-actions">{children}</div> : null}
    </div>
  );
}

export function Card({ title, subtitle, action, children, className, id }: { title?: ReactNode; subtitle?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={"fc-card" + (className ? " " + className : "")} id={id}>
      {title || action ? (
        <div className="fc-card-head">
          <div className="fc-card-head-text">
            {title ? <h3 className="fc-card-title">{title}</h3> : null}
            {subtitle ? <div className="fc-card-sub">{subtitle}</div> : null}
          </div>
          {action ? <div className="fc-card-action">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function DeltaBadge({ current, previous, locale, suffix }: { current: number; previous: number | null | undefined; locale: AdminLocale; suffix?: string }) {
  const delta = deltaOf(current, previous);
  if (delta.kind === "none") return <span className="fc-delta fc-delta-muted">{L(locale, "暂无上期可比数据", "No prior comparison")}</span>;
  if (delta.kind === "new") return <span className="fc-delta fc-delta-up">↑ {L(locale, "新增", "New")}</span>;
  if (delta.kind === "flat") return <span className="fc-delta fc-delta-muted">{L(locale, "持平", "No change")}</span>;
  const pct = delta.pct ?? 0;
  const up = pct > 0;
  return (
    <span className={"fc-delta " + (up ? "fc-delta-up" : "fc-delta-down")}>
      {up ? "↑" : "↓"} {Math.abs(pct).toFixed(1)}%{suffix ? " " + suffix : ""}
    </span>
  );
}

export function KpiCard({
  label, value, hint, current, previous, locale, series, color, title,
}: {
  label: string; value: string; hint?: ReactNode; current?: number; previous?: number | null; locale: AdminLocale;
  series?: (number | null)[]; color?: string; title?: string;
}) {
  return (
    <div className="fc-kpi" title={title}>
      <div className="fc-kpi-label">{label}</div>
      <div className="fc-kpi-row">
        <div className="fc-kpi-value">{value}</div>
        {series ? <div className="fc-kpi-spark"><Sparkline values={series} color={color ?? "var(--accent)"} /></div> : null}
      </div>
      <div className="fc-kpi-foot">
        {current !== undefined ? <DeltaBadge current={current} previous={previous} locale={locale} /> : null}
        {hint ? <span className="fc-kpi-hint">{hint}</span> : null}
      </div>
    </div>
  );
}

export function Badge({ tone = "muted", children, title }: { tone?: "muted" | "success" | "danger" | "warn" | "accent"; children: ReactNode; title?: string }) {
  return <span className={"fc-badge fc-badge-" + tone} title={title}>{children}</span>;
}

export function DedupBadge({ reason, locale }: { reason: string; locale: AdminLocale }) {
  const info = DEDUP_LABELS[reason];
  if (!info) return <Badge tone="muted">{reason}</Badge>;
  return <Badge tone={info.tone as "muted" | "success" | "danger" | "warn" | "accent"}>{pick(locale, info.label)}</Badge>;
}

export function LoadingGrid({ cards = 4, rows = 3, locale }: { cards?: number; rows?: number; locale: AdminLocale }) {
  return (
    <div className="fc-loading" aria-busy="true" aria-label={L(locale, "正在加载", "Loading")}>
      <div className="fc-skeleton fc-skeleton-title" />
      <div className="fc-grid-kpi">
        {Array.from({ length: cards }).map((_, index) => <div key={index} className="fc-skeleton fc-skeleton-kpi" />)}
      </div>
      {Array.from({ length: rows }).map((_, index) => <div key={index} className="fc-skeleton fc-skeleton-block" />)}
    </div>
  );
}

export function AdminErrorState({ error, onRetry, locale }: { error: AdminApiError; onRetry: () => void; locale: AdminLocale }) {
  const network = error.code === "NETWORK_ERROR" || error.status === 0;
  const detail = network
    ? L(locale, "无法连接后台接口，请检查网络后重试。", "Cannot reach the admin API. Check your connection and try again.")
    : L(locale, "后台接口返回了错误，请稍后重试。", "The admin API returned an error. Try again shortly.");
  return (
    <div className="fc-error-state" role="alert">
      <div className="fc-error-title">{L(locale, "数据加载失败", "Could not load data")}</div>
      <div className="fc-error-detail">{detail} <code>{error.status ? error.status + " " : ""}{error.code}</code></div>
      <button type="button" className="fc-btn" onClick={onRetry}>{L(locale, "重试", "Retry")}</button>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="fc-empty">{children}</div>;
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="fc-note">{children}</p>;
}

export function ExportMessage({ message }: { message: { tone: "ok" | "error"; text: string } | null }) {
  if (!message) return null;
  return <span className={"fc-export-msg fc-export-" + message.tone} role="status">{message.text}</span>;
}

export function Table({ children, footer, className }: { children: ReactNode; footer?: ReactNode; className?: string }) {
  return (
    <div className={"fc-table-wrap" + (className ? " " + className : "")}>
      <table className="fc-table">{children}</table>
      {footer ? <div className="fc-table-foot">{footer}</div> : null}
    </div>
  );
}

export function Pagination({ page, pageSize, total, totalPages, onChange, locale, unit }: { page: number; pageSize: number; total: number; totalPages: number; onChange: (page: number) => void; locale: AdminLocale; unit?: string }) {
  const pages = Math.max(1, totalPages || Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="fc-pagination">
      <span className="fc-pagination-info">
        {L(locale, "第 " + fmtNum(from) + "–" + fmtNum(to) + " 条，共 " + fmtNum(total) + " 条", fmtNum(from) + "–" + fmtNum(to) + " of " + fmtNum(total) + (unit ? " " + unit : " rows"))}
      </span>
      <div className="fc-pagination-buttons">
        <button type="button" className="fc-btn fc-btn-sm" onClick={() => onChange(page - 1)} disabled={page <= 1}>{L(locale, "上一页", "Previous")}</button>
        <span className="fc-pagination-page">{page} / {pages}</span>
        <button type="button" className="fc-btn fc-btn-sm" onClick={() => onChange(page + 1)} disabled={page >= pages}>{L(locale, "下一页", "Next")}</button>
      </div>
    </div>
  );
}

export function formatStart(value: string | null | undefined, locale: AdminLocale): string {
  if (!value) return L(locale, "尚未开始采集", "Not collected yet");
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(new Date(value));
}
