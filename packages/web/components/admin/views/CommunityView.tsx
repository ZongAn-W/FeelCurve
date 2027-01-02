"use client";

import { useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import { AdminApiError, adminFetch } from "@/lib/admin-api";
import { fmtDateTime } from "@/lib/admin-format";
import { L } from "@/lib/admin-i18n";
import { useAdminQuery } from "../hooks";
import {
  AdminErrorState,
  Badge,
  Card,
  EmptyState,
  LoadingGrid,
  PageHeader,
  Table,
} from "../ui";

type AdminReportItem = {
  id: string;
  receiptNo: string;
  workId: string;
  versionId: string | null;
  category: string;
  details: string;
  status: string;
  resolution: string | null;
  createdAt: string;
  resolvedAt: string | null;
  target: {
    kind: string;
    title: string;
    handle: string | null;
    visibility: string;
    moderation: string;
    moderationReason: string | null;
  };
};

type AdminAppealItem = {
  id: string;
  workId: string;
  message: string;
  status: string;
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
  target: {
    kind: string;
    title: string;
    moderation: string;
    moderationReason: string | null;
  };
};

type AdminLogItem = {
  id: string;
  workId: string;
  versionId: string | null;
  action: string;
  reason: string;
  actorId: string;
  reportId: string | null;
  createdAt: string;
  details: Record<string, unknown>;
  target: { kind: string; title: string };
};

type PageResponse<T> = { items: T[]; nextCursor: string | null };
type Tab = "reports" | "appeals" | "logs";
type ActionState =
  | { type: "report"; id: string; action: "hide" | "dismiss"; freeze: boolean }
  | { type: "appeal"; id: string; action: "accept" | "reject" }
  | null;

function actionLabel(action: string, locale: "zh" | "en"): string {
  const labels: Record<string, [string, string]> = {
    "work.hidden": ["隐藏作品", "Work hidden"],
    "work.frozen": ["冻结衍生作品", "Derivative frozen"],
    "work.restored": ["解除限制", "Restriction lifted"],
    "report.dismissed": ["驳回举报", "Report dismissed"],
    "appeal.accepted": ["通过申诉", "Appeal accepted"],
    "appeal.rejected": ["驳回申诉", "Appeal rejected"],
  };
  const item = labels[action];
  return item ? L(locale, item[0], item[1]) : action;
}

function categoryLabel(category: string, locale: "zh" | "en"): string {
  const labels: Record<string, [string, string]> = {
    copyright: ["版权或改编许可", "Copyright or license"],
    impersonation: ["冒用身份", "Impersonation"],
    spam: ["垃圾或诱导", "Spam or bait"],
    illegal: ["违法或不当内容", "Illegal or harmful"],
    broken: ["内容无法显示", "Will not display"],
  };
  const item = labels[category];
  return item ? L(locale, item[0], item[1]) : category;
}

function moderationLabel(value: string, locale: "zh" | "en"): string {
  if (value === "hidden") return L(locale, "已隐藏", "Hidden");
  if (value === "frozen") return L(locale, "已冻结", "Frozen");
  return L(locale, "正常", "Clear");
}

export function CommunityView() {
  const { locale } = useLocale();
  const [tab, setTab] = useState<Tab>("reports");
  const [reportStatus, setReportStatus] = useState("open");
  const [appealStatus, setAppealStatus] = useState("open");
  const [reportCursor, setReportCursor] = useState<string | null>(null);
  const [appealCursor, setAppealCursor] = useState<string | null>(null);
  const [logCursor, setLogCursor] = useState<string | null>(null);
  const [reportHistory, setReportHistory] = useState<Array<string | null>>([]);
  const [appealHistory, setAppealHistory] = useState<Array<string | null>>([]);
  const [logHistory, setLogHistory] = useState<Array<string | null>>([]);
  const [workIdFilter, setWorkIdFilter] = useState("");
  const [workIdApplied, setWorkIdApplied] = useState("");
  const [action, setAction] = useState<ActionState>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const reports = useAdminQuery<PageResponse<AdminReportItem>>(
    tab === "reports" ? "community/reports" : null,
    { status: reportStatus, cursor: reportCursor, limit: 30 },
  );
  const appeals = useAdminQuery<PageResponse<AdminAppealItem>>(
    tab === "appeals" ? "community/appeals" : null,
    { status: appealStatus, cursor: appealCursor, limit: 30 },
  );
  const logs = useAdminQuery<PageResponse<AdminLogItem>>(
    tab === "logs" ? "community/logs" : null,
    { workId: workIdApplied, cursor: logCursor, limit: 50 },
  );

  function startAction(next: Exclude<ActionState, null>) {
    setAction(next);
    setReason("");
    setActionError(null);
    setSuccess(null);
  }

  async function submitAction() {
    if (!action || busy) return;
    const clean = reason.trim();
    if (!clean) {
      setActionError(L(locale, "请填写处理理由。", "Enter a reason for this decision."));
      return;
    }
    setBusy(true);
    setActionError(null);
    try {
      if (action.type === "report") {
        await adminFetch(`community/reports/${encodeURIComponent(action.id)}/resolve`, undefined, {
          method: "POST",
          body: {
            action: action.action,
            reason: clean,
            ...(action.action === "hide" ? { freezeDerivatives: action.freeze } : {}),
          },
        });
        setSuccess(
          action.action === "hide"
            ? L(locale, "作品已隐藏，举报已处理。", "The work was hidden and the report resolved.")
            : L(locale, "举报已驳回。", "The report was dismissed."),
        );
        setAction(null);
        setReason("");
        reports.reload();
      } else {
        await adminFetch(`community/appeals/${encodeURIComponent(action.id)}/resolve`, undefined, {
          method: "POST",
          body: { action: action.action, note: clean },
        });
        setSuccess(
          action.action === "accept"
            ? L(locale, "申诉已通过，限制已解除。作者需要重新发布。", "Appeal accepted. The restriction is lifted; the author must publish again.")
            : L(locale, "申诉已驳回。", "Appeal rejected."),
        );
        setAction(null);
        setReason("");
        appeals.reload();
      }
    } catch (caught) {
      const code = caught instanceof AdminApiError ? caught.code : "REQUEST_FAILED";
      setActionError(
        L(locale, "处理没有成功，请稍后重试。", "The action did not complete. Try again.") +
          " (" + code + ")",
      );
    } finally {
      setBusy(false);
    }
  }

  function resetReports(status: string) {
    setReportStatus(status);
    setReportCursor(null);
    setReportHistory([]);
    setAction(null);
    setSuccess(null);
  }

  function resetAppeals(status: string) {
    setAppealStatus(status);
    setAppealCursor(null);
    setAppealHistory([]);
    setAction(null);
    setSuccess(null);
  }

  const reportAction =
    tab === "reports" && action?.type === "report" ? action : null;
  const appealAction =
    tab === "appeals" && action?.type === "appeal" ? action : null;
  const reportActionItem = reportAction
    ? reports.data?.items.find((item) => item.id === reportAction.id) ?? null
    : null;
  const appealActionItem = appealAction
    ? appeals.data?.items.find((item) => item.id === appealAction.id) ?? null
    : null;

  const currentQuery = tab === "reports" ? reports : tab === "appeals" ? appeals : logs;
  const currentData = currentQuery.data;
  const currentNextCursor = currentData?.nextCursor ?? null;
  const historyLength =
    tab === "reports"
      ? reportHistory.length
      : tab === "appeals"
        ? appealHistory.length
        : logHistory.length;

  function goNext() {
    if (!currentNextCursor) return;
    if (tab === "reports") {
      setReportHistory((prev) => [...prev, reportCursor]);
      setReportCursor(currentNextCursor);
    } else if (tab === "appeals") {
      setAppealHistory((prev) => [...prev, appealCursor]);
      setAppealCursor(currentNextCursor);
    } else {
      setLogHistory((prev) => [...prev, logCursor]);
      setLogCursor(currentNextCursor);
    }
  }

  function goBack() {
    if (tab === "reports") {
      const nextHistory = reportHistory.slice(0, -1);
      const previous = reportHistory[reportHistory.length - 1] ?? null;
      setReportHistory(nextHistory);
      setReportCursor(previous);
    } else if (tab === "appeals") {
      const nextHistory = appealHistory.slice(0, -1);
      const previous = appealHistory[appealHistory.length - 1] ?? null;
      setAppealHistory(nextHistory);
      setAppealCursor(previous);
    } else {
      const nextHistory = logHistory.slice(0, -1);
      const previous = logHistory[logHistory.length - 1] ?? null;
      setLogHistory(nextHistory);
      setLogCursor(previous);
    }
  }

  return (
    <div className="fc-content" data-admin-community>
      <PageHeader
        title={L(locale, "社区治理", "Community moderation")}
        description={L(
          locale,
          "处理举报与作者申诉，查看管理员处置记录。举报队列不显示举报人身份。",
          "Review reports and author appeals, and inspect the moderation audit log. Reporter identity is not shown in the queue.",
        )}
      />

      <div className="fc-toolbar">
        <div className="fc-btn-row" role="tablist" aria-label={L(locale, "治理视图", "Moderation view")}>
          {(
            [
              ["reports", L(locale, "举报", "Reports")],
              ["appeals", L(locale, "申诉", "Appeals")],
              ["logs", L(locale, "处置记录", "Audit log")],
            ] as Array<[Tab, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              className={`fc-btn ${tab === value ? "fc-btn-primary" : "fc-btn-ghost"}`}
              onClick={() => {
                setTab(value);
                setAction(null);
                setSuccess(null);
              }}
              data-community-tab={value}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "reports" ? (
          <label className="fc-field" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <span>{L(locale, "状态", "Status")}</span>
            <select
              className="fc-select"
              value={reportStatus}
              onChange={(event) => resetReports(event.target.value)}
              data-report-status
            >
              <option value="open">{L(locale, "待处理", "Open")}</option>
              <option value="resolved">{L(locale, "已处理", "Resolved")}</option>
              <option value="dismissed">{L(locale, "已驳回", "Dismissed")}</option>
              <option value="all">{L(locale, "全部", "All")}</option>
            </select>
          </label>
        ) : tab === "appeals" ? (
          <label className="fc-field" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <span>{L(locale, "状态", "Status")}</span>
            <select
              className="fc-select"
              value={appealStatus}
              onChange={(event) => resetAppeals(event.target.value)}
              data-appeal-status
            >
              <option value="open">{L(locale, "待处理", "Open")}</option>
              <option value="accepted">{L(locale, "已通过", "Accepted")}</option>
              <option value="rejected">{L(locale, "已驳回", "Rejected")}</option>
              <option value="all">{L(locale, "全部", "All")}</option>
            </select>
          </label>
        ) : (
          <div className="fc-btn-row">
            <input
              className="fc-input"
              value={workIdFilter}
              onChange={(event) => setWorkIdFilter(event.target.value)}
              placeholder={L(locale, "按作品 ID 筛选", "Filter by work ID")}
              aria-label={L(locale, "按作品 ID 筛选", "Filter by work ID")}
              data-log-work-filter
            />
            <button
              type="button"
              className="fc-btn"
              onClick={() => {
                setWorkIdApplied(workIdFilter.trim());
                setLogCursor(null);
                setLogHistory([]);
              }}
            >
              {L(locale, "筛选", "Filter")}
            </button>
          </div>
        )}
      </div>

      {success ? (
        <div className="fc-note-box" role="status" style={{ marginBottom: 14 }}>
          <strong>{success}</strong>
        </div>
      ) : null}

      {reportAction ? (
        <Card
          title={
            reportAction.action === "hide"
              ? L(locale, "隐藏作品", "Hide work")
              : L(locale, "驳回举报", "Dismiss report")
          }
          subtitle={
            reportActionItem
              ? `${reportActionItem.target.title} · ${reportActionItem.receiptNo}`
              : reportAction.id
          }
        >
          <p className="fc-note">
            {reportAction.action === "hide"
              ? L(
                  locale,
                  "隐藏会立即停止公开访问，撤销分享链接，并保留草稿供作者修改。",
                  "Hiding stops public access immediately, revokes share links, and keeps the draft for the author to edit.",
                )
              : L(
                  locale,
                  "驳回只处理这一条举报，不改变作品的公开状态。",
                  "Dismissing resolves this report only and does not change the work's public state.",
                )}
          </p>
          <div className="fc-field" style={{ marginTop: 12 }}>
            <span>{L(locale, "处理理由", "Reason")}</span>
            <textarea
              className="fc-input"
              style={{ height: "auto", padding: 9, minHeight: 88, width: "100%" }}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              placeholder={L(locale, "填写处理依据，将写入处置记录", "Explain this decision for the audit log")}
              data-action-reason
            />
          </div>
          {reportAction.action === "hide" ? (
            <label
              className="fc-field"
              style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10 }}
            >
              <input
                type="checkbox"
                checked={reportAction.freeze}
                onChange={(event) =>
                  setAction({ ...reportAction, freeze: event.target.checked })
                }
                data-action-freeze
              />
              <span>
                {L(
                  locale,
                  "同时冻结由该作品衍生的公开作品",
                  "Also freeze public works derived from this one",
                )}
              </span>
            </label>
          ) : null}
          {actionError ? (
            <p className="fc-field-error" role="alert">
              {actionError}
            </p>
          ) : null}
          <div className="fc-btn-row" style={{ marginTop: 14 }}>
            <button
              type="button"
              className="fc-btn fc-btn-primary"
              onClick={() => void submitAction()}
              disabled={busy || !reason.trim()}
              data-action-submit
            >
              {busy
                ? L(locale, "处理中…", "Working…")
                : reportAction.action === "hide"
                  ? L(locale, "确认隐藏", "Hide work")
                  : L(locale, "确认驳回", "Dismiss report")}
            </button>
            <button
              type="button"
              className="fc-btn fc-btn-ghost"
              onClick={() => setAction(null)}
              disabled={busy}
            >
              {L(locale, "取消", "Cancel")}
            </button>
          </div>
        </Card>
      ) : null}

      {appealAction ? (
        <Card
          title={
            appealAction.action === "accept"
              ? L(locale, "通过申诉并解除限制", "Accept appeal and lift restriction")
              : L(locale, "驳回申诉", "Reject appeal")
          }
          subtitle={appealActionItem?.target.title ?? appealAction.id}
        >
          <p className="fc-note">
            {L(
              locale,
              "解除限制不会自动重新公开作品，作者仍需自行发布。",
              "Lifting a restriction does not republish the work. The author still needs to publish it again.",
            )}
          </p>
          {appealActionItem ? (
            <p className="fc-note" style={{ marginTop: 8 }}>
              {L(locale, "申诉说明：", "Appeal: ")}
              {appealActionItem.message}
            </p>
          ) : null}
          <div className="fc-field" style={{ marginTop: 12 }}>
            <span>{L(locale, "回复作者的说明", "Note to the author")}</span>
            <textarea
              className="fc-input"
              style={{ height: "auto", padding: 9, minHeight: 80, width: "100%" }}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              placeholder={L(locale, "说明处理结果", "Explain the outcome")}
              data-action-reason
            />
          </div>
          {actionError ? (
            <p className="fc-field-error" role="alert">
              {actionError}
            </p>
          ) : null}
          <div className="fc-btn-row" style={{ marginTop: 14 }}>
            <button
              type="button"
              className="fc-btn fc-btn-primary"
              onClick={() => void submitAction()}
              disabled={busy || !reason.trim()}
              data-action-submit
            >
              {busy
                ? L(locale, "处理中…", "Working…")
                : appealAction.action === "accept"
                  ? L(locale, "确认通过", "Accept appeal")
                  : L(locale, "确认驳回", "Reject appeal")}
            </button>
            <button
              type="button"
              className="fc-btn fc-btn-ghost"
              onClick={() => setAction(null)}
              disabled={busy}
            >
              {L(locale, "取消", "Cancel")}
            </button>
          </div>
        </Card>
      ) : null}

      {currentQuery.loading ? (
        <LoadingGrid locale={locale} rows={4} />
      ) : currentQuery.error ? (
        <AdminErrorState
          error={currentQuery.error}
          onRetry={currentQuery.reload}
          locale={locale}
        />
      ) : tab === "reports" ? (
        <Card
          title={L(locale, "举报队列", "Report queue")}
          subtitle={L(locale, "仅列出处理所需信息，不包含举报人身份。", "Only the details needed for review are listed. Reporter identity is omitted.")}
        >
          {reports.data?.items.length ? (
            <Table>
              <thead>
                <tr>
                  <th scope="col">{L(locale, "对象", "Target")}</th>
                  <th scope="col">{L(locale, "类型", "Type")}</th>
                  <th scope="col">{L(locale, "说明", "Details")}</th>
                  <th scope="col">{L(locale, "受理编号", "Receipt")}</th>
                  <th scope="col">{L(locale, "状态", "Status")}</th>
                  <th scope="col">{L(locale, "提交时间", "Submitted")}</th>
                  <th scope="col">{L(locale, "操作", "Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {reports.data.items.map((item) => (
                  <tr key={item.id} data-report-row={item.id}>
                    <td>
                      <div className="fc-cell-main">
                        <strong>{item.target.title || L(locale, "未命名", "Untitled")}</strong>
                        <div className="fc-sub">
                          {item.target.kind === "collection"
                            ? L(locale, "合集", "Collection")
                            : L(locale, "预设", "Preset")}
                          {item.target.handle ? ` · @${item.target.handle}` : ""}
                          {" · "}
                          {item.target.moderation === "ok" && item.target.visibility === "public"
                            ? L(locale, "公开中", "Public")
                            : moderationLabel(item.target.moderation, locale)}
                        </div>
                      </div>
                    </td>
                    <td>{categoryLabel(item.category, locale)}</td>
                    <td className="fc-cell-wrap" style={{ maxWidth: 260 }}>
                      {item.details || "—"}
                    </td>
                    <td className="fc-mono">{item.receiptNo}</td>
                    <td>
                      <Badge
                        tone={
                          item.status === "open"
                            ? "warn"
                            : item.status === "resolved"
                              ? "success"
                              : "muted"
                        }
                      >
                        {item.status === "open"
                          ? L(locale, "待处理", "Open")
                          : item.status === "resolved"
                            ? L(locale, "已处理", "Resolved")
                            : L(locale, "已驳回", "Dismissed")}
                      </Badge>
                    </td>
                    <td className="fc-sub">{fmtDateTime(item.createdAt)}</td>
                    <td>
                      {item.status === "open" ? (
                        <div className="fc-btn-row">
                          <button
                            type="button"
                            className="fc-btn fc-btn-sm fc-btn-danger"
                            onClick={() =>
                              startAction({
                                type: "report",
                                id: item.id,
                                action: "hide",
                                freeze: false,
                              })
                            }
                            data-report-hide
                          >
                            {L(locale, "隐藏作品", "Hide")}
                          </button>
                          <button
                            type="button"
                            className="fc-btn fc-btn-sm fc-btn-danger"
                            onClick={() =>
                              startAction({
                                type: "report",
                                id: item.id,
                                action: "hide",
                                freeze: true,
                              })
                            }
                            data-report-hide-freeze
                          >
                            {L(locale, "隐藏并冻结衍生", "Hide and freeze")}
                          </button>
                          <button
                            type="button"
                            className="fc-btn fc-btn-sm fc-btn-ghost"
                            onClick={() =>
                              startAction({
                                type: "report",
                                id: item.id,
                                action: "dismiss",
                                freeze: false,
                              })
                            }
                            data-report-dismiss
                          >
                            {L(locale, "驳回", "Dismiss")}
                          </button>
                        </div>
                      ) : (
                        <span className="fc-sub">
                          {item.resolution === "hidden"
                            ? L(locale, "已隐藏作品", "Work hidden")
                            : L(locale, "已驳回", "Dismissed")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState>{L(locale, "暂无举报记录。", "No reports in this view.")}</EmptyState>
          )}
        </Card>
      ) : tab === "appeals" ? (
        <Card
          title={L(locale, "作者申诉", "Author appeals")}
          subtitle={L(locale, "通过后只解除限制，不会自动重新公开。", "Accepting lifts the restriction only. The work stays private until the author publishes again.")}
        >
          {appeals.data?.items.length ? (
            <Table>
              <thead>
                <tr>
                  <th scope="col">{L(locale, "对象", "Target")}</th>
                  <th scope="col">{L(locale, "处理原因", "Restriction reason")}</th>
                  <th scope="col">{L(locale, "申诉说明", "Appeal")}</th>
                  <th scope="col">{L(locale, "状态", "Status")}</th>
                  <th scope="col">{L(locale, "提交时间", "Submitted")}</th>
                  <th scope="col">{L(locale, "操作", "Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {appeals.data.items.map((item) => (
                  <tr key={item.id} data-appeal-row={item.id}>
                    <td>
                      <div className="fc-cell-main">
                        <strong>{item.target.title || L(locale, "未命名", "Untitled")}</strong>
                        <div className="fc-sub">
                          {item.target.kind === "collection"
                            ? L(locale, "合集", "Collection")
                            : L(locale, "预设", "Preset")}
                          {" · "}
                          {moderationLabel(item.target.moderation, locale)}
                        </div>
                      </div>
                    </td>
                    <td className="fc-cell-wrap" style={{ maxWidth: 180 }}>
                      {item.target.moderationReason || "—"}
                    </td>
                    <td className="fc-cell-wrap" style={{ maxWidth: 280 }}>
                      {item.message}
                      {item.resolutionNote ? (
                        <div className="fc-sub">
                          {L(locale, "处理说明：", "Note: ")}
                          {item.resolutionNote}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <Badge
                        tone={
                          item.status === "open"
                            ? "warn"
                            : item.status === "accepted"
                              ? "success"
                              : "muted"
                        }
                      >
                        {item.status === "open"
                          ? L(locale, "待处理", "Open")
                          : item.status === "accepted"
                            ? L(locale, "已通过", "Accepted")
                            : L(locale, "已驳回", "Rejected")}
                      </Badge>
                    </td>
                    <td className="fc-sub">{fmtDateTime(item.createdAt)}</td>
                    <td>
                      {item.status === "open" ? (
                        <div className="fc-btn-row">
                          <button
                            type="button"
                            className="fc-btn fc-btn-sm fc-btn-primary"
                            onClick={() =>
                              startAction({
                                type: "appeal",
                                id: item.id,
                                action: "accept",
                              })
                            }
                            data-appeal-accept
                          >
                            {L(locale, "通过并解除", "Accept")}
                          </button>
                          <button
                            type="button"
                            className="fc-btn fc-btn-sm fc-btn-ghost"
                            onClick={() =>
                              startAction({
                                type: "appeal",
                                id: item.id,
                                action: "reject",
                              })
                            }
                            data-appeal-reject
                          >
                            {L(locale, "驳回", "Reject")}
                          </button>
                        </div>
                      ) : (
                        <span className="fc-sub">{fmtDateTime(item.resolvedAt)}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState>{L(locale, "暂无申诉记录。", "No appeals in this view.")}</EmptyState>
          )}
        </Card>
      ) : (
        <Card
          title={L(locale, "处置记录", "Audit log")}
          subtitle={L(locale, "记录管理员操作、理由和对象，用于复核。", "Admin actions, reasons, and targets for later review.")}
        >
          {logs.data?.items.length ? (
            <Table>
              <thead>
                <tr>
                  <th scope="col">{L(locale, "时间", "Time")}</th>
                  <th scope="col">{L(locale, "动作", "Action")}</th>
                  <th scope="col">{L(locale, "对象", "Target")}</th>
                  <th scope="col">{L(locale, "理由", "Reason")}</th>
                  <th scope="col">{L(locale, "管理员", "Admin")}</th>
                </tr>
              </thead>
              <tbody>
                {logs.data.items.map((item) => (
                  <tr key={item.id}>
                    <td className="fc-sub">{fmtDateTime(item.createdAt)}</td>
                    <td>
                      <Badge
                        tone={
                          item.action.includes("restored") ||
                          item.action.includes("accepted")
                            ? "success"
                            : item.action.includes("dismissed")
                              ? "muted"
                              : "danger"
                        }
                      >
                        {actionLabel(item.action, locale)}
                      </Badge>
                    </td>
                    <td>
                      <div className="fc-cell-main">
                        <strong>{item.target.title || L(locale, "未命名", "Untitled")}</strong>
                        <div className="fc-mono fc-sub">{item.workId}</div>
                      </div>
                    </td>
                    <td className="fc-cell-wrap" style={{ maxWidth: 300 }}>
                      {item.reason}
                    </td>
                    <td className="fc-mono fc-sub">{item.actorId.slice(-8)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState>{L(locale, "暂无处置记录。", "No moderation actions yet.")}</EmptyState>
          )}
        </Card>
      )}

      {currentData && (historyLength > 0 || currentNextCursor) ? (
        <div className="fc-pagination">
          <span className="fc-pagination-info">
            {L(locale, "每页显示有限条数，可继续翻页。", "Showing a limited page. Use the controls to move through results.")}
          </span>
          <div className="fc-pagination-buttons">
            <button
              type="button"
              className="fc-btn fc-btn-sm"
              onClick={goBack}
              disabled={historyLength === 0 || currentQuery.refreshing}
            >
              {L(locale, "上一页", "Previous")}
            </button>
            <span className="fc-pagination-page">{historyLength + 1}</span>
            <button
              type="button"
              className="fc-btn fc-btn-sm"
              onClick={goNext}
              disabled={!currentNextCursor || currentQuery.refreshing}
            >
              {L(locale, "下一页", "Next")}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
