"use client";

import { useEffect, useState } from "react";
import {
  StaggerList,
  type StaggerListItem,
} from "@/components/effects/StaggerList";
import { STAGGER_LIST } from "@/content/effects/stagger-list/constants";
import {
  readBool,
  readNumber,
  type DemoPreview,
  type Params,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

type Copy = {
  label: string;
  title: string;
  replay: string;
  add: string;
  note: string;
  addedNote: string;
  items: StaggerListItem[];
  added: StaggerListItem[];
};

const COPY: Record<Locale, Copy> = {
  zh: {
    label: "RECENT ACTIVITY",
    title: "最近活动",
    replay: "重播",
    add: "添加两行",
    note: "重播 = 用新的 key 重新挂载列表",
    addedNote: "新增行按加入顺序起步，原来的行保持不动",
    items: [
      { id: "build", title: "构建通过", meta: "09:12" },
      { id: "export", title: "提示词已导出", meta: "09:08" },
      { id: "tokens", title: "设计令牌已同步", meta: "08:54" },
      { id: "review", title: "视觉验收通过", meta: "08:31" },
      { id: "merge", title: "组件已合并", meta: "08:02" },
      { id: "deploy", title: "预览环境已部署", meta: "07:45" },
    ],
    added: [
      { id: "added-1", title: "新成员加入", meta: "07:30" },
      { id: "added-2", title: "草稿已保存", meta: "07:12" },
      { id: "added-3", title: "评论已解决", meta: "06:58" },
      { id: "added-4", title: "分支已同步", meta: "06:40" },
      { id: "added-5", title: "预览已更新", meta: "06:22" },
      { id: "added-6", title: "测试已排队", meta: "06:05" },
      { id: "added-7", title: "构建缓存命中", meta: "05:48" },
      { id: "added-8", title: "导出已完成", meta: "05:30" },
      { id: "added-9", title: "权限已更新", meta: "05:14" },
      { id: "added-10", title: "通知已发送", meta: "04:58" },
      { id: "added-11", title: "版本已标记", meta: "04:40" },
      { id: "added-12", title: "备份已完成", meta: "04:22" },
      { id: "added-13", title: "索引已刷新", meta: "04:05" },
      { id: "added-14", title: "日志已归档", meta: "03:48" },
    ],
  },
  en: {
    label: "RECENT ACTIVITY",
    title: "Recent activity",
    replay: "Replay",
    add: "Add two rows",
    note: "Replay remounts the list with a new key",
    addedNote: "New rows enter in the order they were added; existing rows stay put",
    items: [
      { id: "build", title: "Build passed", meta: "09:12" },
      { id: "export", title: "Prompt exported", meta: "09:08" },
      { id: "tokens", title: "Design tokens synced", meta: "08:54" },
      { id: "review", title: "Visual review passed", meta: "08:31" },
      { id: "merge", title: "Component merged", meta: "08:02" },
      { id: "deploy", title: "Preview deployed", meta: "07:45" },
    ],
    added: [
      { id: "added-1", title: "Member joined", meta: "07:30" },
      { id: "added-2", title: "Draft saved", meta: "07:12" },
      { id: "added-3", title: "Comment resolved", meta: "06:58" },
      { id: "added-4", title: "Branch synced", meta: "06:40" },
      { id: "added-5", title: "Preview updated", meta: "06:22" },
      { id: "added-6", title: "Tests queued", meta: "06:05" },
      { id: "added-7", title: "Build cache hit", meta: "05:48" },
      { id: "added-8", title: "Export finished", meta: "05:30" },
      { id: "added-9", title: "Permissions updated", meta: "05:14" },
      { id: "added-10", title: "Notification sent", meta: "04:58" },
      { id: "added-11", title: "Version tagged", meta: "04:40" },
      { id: "added-12", title: "Backup finished", meta: "04:22" },
      { id: "added-13", title: "Index refreshed", meta: "04:05" },
      { id: "added-14", title: "Logs archived", meta: "03:48" },
    ],
  },
};

type StaggerListDemoProps = {
  params: Params;
  locale: Locale;
  compact?: boolean;
  preview?: DemoPreview;
  hold?: boolean;
  onReplayClick?: () => void;
};

export function StaggerListDemo({
  params,
  locale,
  compact = false,
  preview,
  hold = false,
  onReplayClick,
}: StaggerListDemoProps) {
  const stagger = readNumber(params, "stagger", STAGGER_LIST.defaults.stagger);
  const duration = readNumber(params, "duration", STAGGER_LIST.defaults.duration);
  const rise = readNumber(params, "rise", STAGGER_LIST.defaults.rise);
  const cap = readNumber(params, "cap", STAGGER_LIST.defaults.cap);
  const animateAdded = readBool(
    params,
    "animateAdded",
    STAGGER_LIST.defaults.animateAdded,
  );
  const copy = COPY[locale];

  // Bumping the token remounts StaggerList; the entrance is one-shot per mount.
  const [run, setRun] = useState(0);
  const [addedCount, setAddedCount] = useState(0);
  const [settled, setSettled] = useState(false);
  const previewRun = preview ? preview.play + preview.replay : 0;
  const activeRun = preview ? previewRun : run;
  const shouldAnimate = hold
    ? false
    : preview
      ? previewRun > 0 && preview.visible && !settled
      : true;
  const visibleItems = preview
    ? copy.items
    : [...copy.items, ...copy.added.slice(0, addedCount)];

  useEffect(() => {
    if (!preview) return;
    if (previewRun === 0 || !preview.visible) {
      setSettled(true);
      return;
    }
    setSettled(false);
    const lastDelay = Math.min(copy.items.length - 1, cap) * stagger;
    const timer = window.setTimeout(
      () => setSettled(true),
      lastDelay + duration + 40,
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewRun, preview?.visible, stagger, duration, cap, copy.items.length]);

  return (
    <div
      data-demo="stagger-list"
      data-compact={compact || undefined}
      className="w-[340px] max-w-full"
    >
      <div className={compact ? "" : "panel p-4"}>
        {!compact && (
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#6a6d74]">
                {copy.label}
              </p>
              <p className="mt-1 text-[13px] font-medium text-[#edeef0]">
                {copy.title}
              </p>
              <p className="mt-1 font-mono text-[10px] text-[#6a6d74]">
                {`${stagger}ms · ${duration}ms · ${rise}px · cap ${cap}`}
              </p>
            </div>
            {!preview && (
              <div className="flex shrink-0 flex-col items-stretch gap-1.5">
                <button
                  type="button"
                  data-replay="stagger-list"
                  onClick={() => {
                    onReplayClick?.();
                    setAddedCount(0);
                    setRun((value) => value + 1);
                  }}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#9a9ca1] transition-colors hover:border-[#c9f45a]/60 hover:text-[#c9f45a]"
                >
                  {copy.replay}
                </button>
                <button
                  type="button"
                  data-add-rows="stagger-list"
                  disabled={addedCount >= copy.added.length}
                  onClick={() => {
                    setAddedCount((count) =>
                      Math.min(copy.added.length, count + 2),
                    );
                  }}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#9a9ca1] transition-colors hover:border-[#c9f45a]/60 hover:text-[#c9f45a] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copy.add}
                </button>
              </div>
            )}
          </div>
        )}

        <div className={compact ? "" : "mt-3"}>
          <StaggerList
            key={`${activeRun}-${shouldAnimate ? "a" : "s"}-${stagger}-${duration}-${rise}-${cap}`}
            items={visibleItems}
            stagger={stagger}
            duration={duration}
            rise={rise}
            cap={cap}
            label={copy.title}
            animate={shouldAnimate}
            animateAdded={animateAdded}
          />
        </div>
        {!compact && (
          <div className="mt-2.5 space-y-1 font-mono text-[10px] text-[#6a6d74]">
            <p>{copy.note}</p>
            {animateAdded && <p>{copy.addedNote}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
