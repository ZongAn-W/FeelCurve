"use client";

import { useEffect, useRef } from "react";
import {
  ToastStack,
  type ToastStackHandle,
} from "@/components/effects/ToastStack";
import { TOAST_EXIT } from "@/content/effects/toast-exit/constants";
import {
  readBool,
  readNumber,
  type DemoPreview,
  type Params,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

type Copy = {
  title: string;
  success: string;
  error: string;
  close: string;
  connected: string;
  successMessages: string[];
  errorMessages: string[];
};

const COPY: Record<Locale, Copy> = {
  zh: {
    title: "通知中心",
    success: "成功通知",
    error: "错误通知",
    close: "关闭通知",
    connected: "连接成功",
    successMessages: ["文件已保存", "提示词已复制", "设置已更新"],
    errorMessages: ["网络连接超时", "保存失败，请重试", "没有操作权限"],
  },
  en: {
    title: "Notification center",
    success: "Success toast",
    error: "Error toast",
    close: "Dismiss toast",
    connected: "Connected",
    successMessages: ["File saved", "Prompt copied", "Settings updated"],
    errorMessages: ["Network timeout", "Save failed, try again", "Permission denied"],
  },
};

type ToastExitDemoProps = {
  params: Params;
  locale: Locale;
  compact?: boolean;
  preview?: DemoPreview;
};

export function ToastExitDemo({
  params,
  locale,
  compact = false,
  preview,
}: ToastExitDemoProps) {
  const enterMs = readNumber(params, "enterMs", TOAST_EXIT.defaults.enterMs);
  const exitMs = readNumber(params, "exitMs", TOAST_EXIT.defaults.exitMs);
  const travel = readNumber(params, "travel", TOAST_EXIT.defaults.travel);
  const holdMs = readNumber(params, "holdMs", TOAST_EXIT.defaults.holdMs);
  const closeGaps = readBool(
    params,
    "closeGaps",
    TOAST_EXIT.defaults.closeGaps,
  );
  const copy = COPY[locale];

  const stackRef = useRef<ToastStackHandle>(null);
  const successIndex = useRef(0);
  const errorIndex = useRef(0);
  const autoTimersRef = useRef<number[]>([]);
  const sentRef = useRef(0);
  const lastPreviewRunRef = useRef<string | null>(null);
  const hasPreview = Boolean(preview);
  const previewRun = preview?.play ?? 0;

  // The stage never starts empty: one toast arrives shortly after mount so the
  // entrance is visible without any interaction. On a home card the pushes
  // wait for the first visible frame, pause when the card leaves, and never
  // run while the page is hidden.
  useEffect(() => {
    if (hasPreview) {
      if (previewRun === 0 || !preview?.visible) return;
      const run = `${locale}-${previewRun}`;
      if (lastPreviewRunRef.current !== run) {
        lastPreviewRunRef.current = run;
        sentRef.current = 0;
      }
    } else {
      sentRef.current = 0;
    }
    const delay = compact ? 120 : TOAST_EXIT.demo.firstToastDelay;
    const messages = compact
      ? [copy.connected, copy.successMessages[0] ?? copy.connected]
      : [copy.connected];
    const timers: number[] = [];
    for (let index = sentRef.current; index < messages.length; index += 1) {
      timers.push(
        window.setTimeout(() => {
          if (document.visibilityState === "hidden") return;
          sentRef.current = index + 1;
          stackRef.current?.push(messages[index], "success");
        }, delay + index * 520),
      );
    }
    autoTimersRef.current = timers;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      autoTimersRef.current = [];
    };
  }, [compact, locale, copy.connected, copy.successMessages, hasPreview, previewRun, preview?.visible]);

  const stopAutoPushes = () => {
    autoTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    autoTimersRef.current = [];
    const total = compact ? 2 : 1;
    sentRef.current = total;
  };

  const pushSuccess = () => {
    stopAutoPushes();
    const messages = copy.successMessages;
    stackRef.current?.push(
      messages[successIndex.current % messages.length],
      "success",
    );
    successIndex.current += 1;
  };

  const pushError = () => {
    stopAutoPushes();
    const messages = copy.errorMessages;
    stackRef.current?.push(
      messages[errorIndex.current % messages.length],
      "error",
    );
    errorIndex.current += 1;
  };

  return (
    <div
      data-demo="toast-exit"
      data-compact={compact || undefined}
      className="w-[340px] max-w-full"
    >
      <div
        className={compact ? "relative overflow-hidden px-3 py-2" : "relative overflow-hidden p-4"}
        style={{ height: compact ? 228 : TOAST_EXIT.demo.height }}
      >
        {compact && (
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
              {locale === "zh" ? "通知流" : "Notifications"}
            </span>
          </div>
        )}

        {!compact && (
          <>
            <p className="text-sm font-medium text-ink">{copy.title}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                data-push="success"
                onClick={pushSuccess}
                style={{ border: 0, minHeight: 32 }} className="demoAction"
              >
                {copy.success}
              </button>
              <button
                type="button"
                data-push="error"
                onClick={pushError}
                style={{ border: 0, minHeight: 32 }} className="demoAction"
              >
                {copy.error}
              </button>
            </div>
          </>
        )}

        <ToastStack
          key={locale}
          ref={stackRef}
          enterMs={enterMs}
          exitMs={exitMs}
          travel={travel}
          holdMs={holdMs}
          closeGaps={closeGaps}
          persistent={compact}
          closeLabel={copy.close}
        />
      </div>
    </div>
  );
}
