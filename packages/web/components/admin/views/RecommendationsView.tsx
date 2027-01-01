"use client";

import { useEffect, useMemo, useState, type DragEvent } from "react";
import { useLocale } from "@/components/providers/Providers";

import { compareRatings } from "../../../../api/src/catalog/ratings";
import {useAdminEffects} from "../useAdminEffects";
import { adminGroupLabel } from "@/lib/admin-effects";
import { AdminApiError, adminFetch } from "@/lib/admin-api";
import { fmtDateTime, fmtNum } from "@/lib/admin-format";
import { L, type AdminLocale } from "@/lib/admin-i18n";
import type { RecommendationOrderResponse } from "@/lib/admin-types";
import { resolveRecommendationOrder } from "@/lib/effect-catalog";
import { announceRecommendationOrder } from "@/lib/effect-recommendations";
import { useAdminQuery } from "../hooks";
import { AdminErrorState, Badge, Card, EmptyState, LoadingGrid, Note, PageHeader } from "../ui";

function sameOrder(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((slug, index) => slug === b[index]);
}

function requestErrorText(error: unknown, locale: AdminLocale): string {
  if (error instanceof AdminApiError) {
    if (error.code === "INVALID_RECOMMENDATION_ORDER") {
      return L(
        locale,
        "排序没有保存，动效列表可能已经更新。请刷新页面后再试。",
        "The order wasn't saved because the effect list may have changed. Refresh the page and try again.",
      );
    }
    if (error.status === 401 || error.status === 403) {
      return L(
        locale,
        "登录状态已失效或没有权限，请重新登录后再试。",
        "Your session expired or you don't have permission. Sign in again and retry.",
      );
    }
  }
  return L(locale, "排序没有保存，请检查网络后重试。", "The order wasn't saved. Check your connection and try again.");
}

function MoveUpIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>;
}

function MoveDownIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>;
}

function MoveTopIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 5h14M12 19V9M7 14l5-5 5 5" /></svg>;
}

function DragHandleIcon() {
  return (
    <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true">
      <circle cx="4" cy="4" r="1.4" /><circle cx="10" cy="4" r="1.4" />
      <circle cx="4" cy="9" r="1.4" /><circle cx="10" cy="9" r="1.4" />
      <circle cx="4" cy="14" r="1.4" /><circle cx="10" cy="14" r="1.4" />
    </svg>
  );
}

export function RecommendationsView() {
  const { locale } = useLocale();
  const {adminEffectBySlug,livePromptModules}=useAdminEffects();
  const query = useAdminQuery<RecommendationOrderResponse>("recommendations");
  const [draft, setDraft] = useState<string[]>([]);
  const [baseline, setBaseline] = useState<string[]>([]);
  const [meta, setMeta] = useState<{ customized: boolean; updatedAt: string | null } | null>(null);
  const [search, setSearch] = useState("");
  const [dragSlug, setDragSlug] = useState<string | null>(null);
  const [overSlug, setOverSlug] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "reset" | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!query.data) return;
    const order = resolveRecommendationOrder(livePromptModules, query.data.order);
    setDraft(order);
    setBaseline(order);
    setMeta({ customized: query.data.customized, updatedAt: query.data.updatedAt });
    setSearch("");
    setMessage(null);
    setDragSlug(null);
    setOverSlug(null);
  }, [query.data,livePromptModules]);

  const dirty = draft.length > 0 && !sameOrder(draft, baseline);
  const normalizedSearch = search.trim().toLowerCase();
  const visible = useMemo(() => {
    return draft.flatMap((slug, index) => {
      const effect = adminEffectBySlug[slug];
      const name = effect ? effect.name[locale] : slug;
      const group = effect ? adminGroupLabel(effect.group, locale) : "";
      const searchable = [
        slug,
        effect?.name.zh,
        effect?.name.en,
        effect ? adminGroupLabel(effect.group, "zh") : "",
        effect ? adminGroupLabel(effect.group, "en") : "",
      ].filter(Boolean).join(" ").toLowerCase();
      if (normalizedSearch && !searchable.includes(normalizedSearch)) return [];
      return [{ slug, index, name, group }];
    });
  }, [draft, locale, normalizedSearch,adminEffectBySlug]);

  function updateDraft(next: string[]) {
    setDraft(next);
    setMessage(null);
  }

  function move(slug: string, targetIndex: number) {
    const from = draft.indexOf(slug);
    if (from < 0 || targetIndex < 0 || targetIndex >= draft.length || from === targetIndex) return;
    const next = [...draft];
    const [item] = next.splice(from, 1);
    next.splice(targetIndex, 0, item);
    updateDraft(next);
  }

  function shiftVisible(slug: string, direction: -1 | 1) {
    const position = visible.findIndex((item) => item.slug === slug);
    const neighbor = visible[position + direction];
    if (!neighbor) return;
    move(slug, neighbor.index);
  }

  function onDragStart(event: DragEvent<HTMLElement>, slug: string) {
    if (busy) {
      event.preventDefault();
      return;
    }
    setDragSlug(slug);
    setMessage(null);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", slug);
  }

  function onDragOver(event: DragEvent<HTMLLIElement>, slug: string) {
    if (!dragSlug || dragSlug === slug || busy) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (overSlug !== slug) setOverSlug(slug);
  }

  function onDrop(event: DragEvent<HTMLLIElement>, slug: string) {
    if (!dragSlug || busy) return;
    event.preventDefault();
    const targetIndex = draft.indexOf(slug);
    if (targetIndex >= 0 && targetIndex !== draft.indexOf(dragSlug)) move(dragSlug, targetIndex);
    setDragSlug(null);
    setOverSlug(null);
  }

  function onDragEnd() {
    setDragSlug(null);
    setOverSlug(null);
  }

  function applyServerOrder(result: RecommendationOrderResponse) {
    const order = resolveRecommendationOrder(livePromptModules, result.order);
    setDraft(order);
    setBaseline(order);
    setMeta({ customized: result.customized, updatedAt: result.updatedAt });
    setDragSlug(null);
    setOverSlug(null);
    announceRecommendationOrder();
  }

  async function save() {
    if (!dirty || busy) return;
    setBusy("save");
    setMessage(null);
    try {
      const result = await adminFetch<RecommendationOrderResponse>("recommendations", undefined, {
        method: "PUT",
        body: { order: draft },
      });
      applyServerOrder(result);
      setMessage({
        tone: "ok",
        text: L(locale, "推荐排序已保存，效果库会按新顺序展示。", "Recommended order saved. The effects catalog now uses it."),
      });
    } catch (error) {
      setMessage({ tone: "error", text: requestErrorText(error, locale) });
    } finally {
      setBusy(null);
    }
  }

  async function reset() {
    if (busy || (!dirty && !meta?.customized)) return;
    const confirmed = window.confirm(
      L(locale, "恢复默认推荐排序？当前保存的自定义顺序会被替换。", "Restore the default recommended order? The saved custom order will be replaced."),
    );
    if (!confirmed) return;
    setBusy("reset");
    setMessage(null);
    if (!meta?.customized) {
      const order = resolveRecommendationOrder(livePromptModules, []);
      updateDraft(order);
      setBusy(null);
      setMessage({ tone: "ok", text: L(locale, "已恢复默认推荐顺序。", "Default recommended order restored.") });
      return;
    }
    try {
      const result = await adminFetch<RecommendationOrderResponse>("recommendations", undefined, { method: "DELETE" });
      applyServerOrder(result);
      setMessage({ tone: "ok", text: L(locale, "已恢复默认推荐顺序。", "Default recommended order restored.") });
    } catch (error) {
      setMessage({ tone: "error", text: requestErrorText(error, locale) });
    } finally {
      setBusy(null);
    }
  }

  if (query.error) {
    return (
      <AdminErrorState
        error={query.error}
        onRetry={() => { void query.reload(); }}
        locale={locale}
      />
    );
  }
  if (query.loading || !meta) {
    return <LoadingGrid cards={0} rows={2} locale={locale} />;
  }

  const countText = normalizedSearch
    ? L(
        locale,
        "显示 " + fmtNum(visible.length) + " / " + fmtNum(draft.length) + " 个动效",
        fmtNum(visible.length) + " of " + fmtNum(draft.length) + " effects shown",
      )
    : L(locale, "共 " + fmtNum(draft.length) + " 个动效", fmtNum(draft.length) + " effects");
  const hasCustomOrder = meta.customized;

  return (
    <div className="fc-reco-page">
      <PageHeader
        title={L(locale, "推荐排序", "Recommended order")}
        description={L(
          locale,
          "调整效果库在推荐排序下的展示顺序。拖动或用按钮排好顺序后保存，保存后对所有访客生效。",
          "Change the order of effects in the catalog when sorted by Recommended. Arrange them by dragging or with the row buttons, then save to apply the order for all visitors.",
        )}
      >
        <div className="fc-btn-row">
          <button type="button" className="fc-btn" disabled={!!busy} onClick={async()=>{
            try{
              const rows=await adminFetch<{slug:string;number:number;result:{grade:string;total:number}|null}[]>("ratings");
              const active=new Set(draft);
              const sorted=rows.filter(r=>active.has(r.slug)).sort(compareRatings).map(r=>r.slug);
              if(sorted.length!==draft.length) throw Error();
              updateDraft(sorted);setSearch("");
              setMessage({tone:"ok",text:L(locale,"已按评级预排，保存后才会生效。","Previewing rating order. Save to apply.")});
            }catch{setMessage({tone:"error",text:L(locale,"无法读取评级，请刷新。","Could not load ratings. Refresh the page.")})}
          }}>{L(locale,"按评级预排","Preview by rating")}</button>
          <button type="button" className="fc-btn" disabled={busy !== null || (!dirty && !hasCustomOrder)} onClick={() => { void reset(); }}>
            {busy === "reset" ? L(locale, "恢复中…", "Restoring…") : L(locale, "恢复默认", "Restore default")}
          </button>
          <button type="button" className="fc-btn fc-btn-primary" disabled={!dirty || busy !== null} onClick={() => { void save(); }}>
            {busy === "save" ? L(locale, "保存中…", "Saving…") : L(locale, "保存排序", "Save order")}
          </button>
        </div>
      </PageHeader>

      <Note>
        {L(
          locale,
          "拖动每行左侧的手柄，或用右侧按钮上移、下移、置顶。这里调整的是未搜索时的推荐顺序，其他排序方式不受影响。",
          "Drag the handle on the left of a row, or use the buttons on the right to move it up, down, or to the top. This controls the Recommended order when no search is active; other sorting options are unchanged.",
        )}
      </Note>

      <Card
        title={L(locale, "排序列表", "Order list")}
        subtitle={countText}
        action={
          <input
            type="search"
            className="fc-input fc-reco-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={L(locale, "筛选名称、分组或 slug", "Filter by name, group, or slug")}
            aria-label={L(locale, "筛选动效", "Filter effects")}
          />
        }
      >
        <div className="fc-reco-toolbar">
          <div className="fc-reco-status">
            {dirty ? (
              <Badge tone="warn">{L(locale, "有未保存的改动", "Unsaved changes")}</Badge>
            ) : hasCustomOrder ? (
              <Badge tone="accent">{L(locale, "已保存自定义排序", "Custom order saved")}</Badge>
            ) : (
              <Badge tone="muted">{L(locale, "正在使用默认顺序", "Using the default order")}</Badge>
            )}
            {hasCustomOrder && meta.updatedAt ? (
              <span className="fc-reco-meta">
                {L(locale, "上次保存 ", "Last saved ")}
                {fmtDateTime(meta.updatedAt)}
              </span>
            ) : null}
          </div>
          {dirty ? (
            <span className="fc-reco-meta">
              {L(locale, "保存后才会对访客生效。", "Changes apply after you save.")}
            </span>
          ) : null}
        </div>

        {message ? (
          <div className={message.tone === "error" ? "fc-msg-error" : "fc-msg-ok"} role={message.tone === "error" ? "alert" : "status"}>
            {message.text}
          </div>
        ) : null}

        {visible.length === 0 ? (
          <EmptyState>
            {L(locale, "没有匹配的动效。可以换个名称或 slug 试试。", "No effects match. Try another name or slug.")}
          </EmptyState>
        ) : (
          <ol className="fc-reco-list" aria-label={L(locale, "推荐排序列表", "Recommended order list")}>
            {visible.map((item, position) => {
              const atTop = item.index === 0;
              const rowClass = "fc-reco-row"
                + (dragSlug === item.slug ? " fc-reco-row-dragging" : "")
                + (overSlug === item.slug ? " fc-reco-row-over" : "");
              return (
                <li
                  key={item.slug}
                  className={rowClass}
                  onDragOver={(event) => onDragOver(event, item.slug)}
                  onDrop={(event) => onDrop(event, item.slug)}
                >
                  <span
                    className="fc-reco-handle"
                    draggable={busy === null}
                    title={L(locale, "拖动调整顺序", "Drag to reorder")}
                    aria-hidden="true"
                    onDragStart={(event) => onDragStart(event, item.slug)}
                    onDragEnd={onDragEnd}
                  >
                    <DragHandleIcon />
                  </span>
                  <button type="button" className="fc-reco-no" onClick={()=>{
                    const value=Number(prompt(L(locale,"移到第几位？","Move to position"),String(item.index+1)));
                    if(Number.isInteger(value)&&value>0&&value<=draft.length)move(item.slug,value-1);
                  }} title={L(locale,"指定位置","Set position")}>{item.index + 1}</button>
                  <span className="fc-reco-main">
                    <span className="fc-reco-name">{item.name}</span>
                    <span className="fc-reco-sub">
                      <code>{item.slug}</code>
                      {item.group ? <span className="fc-reco-group">{item.group}</span> : null}
                    </span>
                  </span>
                  <span className="fc-reco-actions">
                    <button
                      type="button"
                      className="fc-reco-move"
                      disabled={busy !== null || position === 0}
                      aria-label={L(locale, "将 " + item.name + " 上移一位", "Move " + item.name + " up one")}
                      title={L(locale, "上移一位", "Move up one")}
                      onClick={() => shiftVisible(item.slug, -1)}
                    >
                      <MoveUpIcon />
                    </button>
                    <button
                      type="button"
                      className="fc-reco-move"
                      disabled={busy !== null || position === visible.length - 1}
                      aria-label={L(locale, "将 " + item.name + " 下移一位", "Move " + item.name + " down one")}
                      title={L(locale, "下移一位", "Move down one")}
                      onClick={() => shiftVisible(item.slug, 1)}
                    >
                      <MoveDownIcon />
                    </button>
                    <button
                      type="button"
                      className="fc-reco-move"
                      disabled={busy !== null || atTop}
                      aria-label={L(locale, "将 " + item.name + " 移到最前", "Move " + item.name + " to the top")}
                      title={L(locale, "移到最前", "Move to top")}
                      onClick={() => move(item.slug, 0)}
                    >
                      <MoveTopIcon />
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </Card>
    </div>
  );
}
