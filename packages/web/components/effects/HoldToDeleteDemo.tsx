"use client";

import { useState } from "react";
import { HoldToDelete } from "@/components/effects/HoldToDelete";
import { HOLD } from "@/content/effects/hold-to-delete/constants";
import { readNumber, type Params } from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

type HoldToDeleteDemoProps = {
  params: Params;
  locale: Locale;
  compact?: boolean;
  stageTheme?: "light" | "dark";
};

export function HoldToDeleteDemo({
  params,
  locale,
  compact = false,
  stageTheme,
}: HoldToDeleteDemoProps) {
  const holdMs = readNumber(params, "holdMs", HOLD.defaults.holdMs);
  const resetMs = readNumber(params, "resetMs", HOLD.defaults.resetMs);
  const ringWidth = readNumber(params, "ringWidth", HOLD.defaults.ringWidth);

  const [deleted, setDeleted] = useState(false);
  const zh = locale === "zh";
  const seconds = (holdMs / 1000).toFixed(1);

  return (
    <div
      data-demo="hold-to-delete"
      data-compact={compact || undefined}
      className={
        compact
          ? "flex w-full flex-col items-center justify-center gap-5 px-4 py-6"
          : "mx-auto flex min-h-[280px] w-full max-w-[360px] flex-col items-center justify-center gap-7 px-6 py-10"
      }
    >
      <HoldToDelete
        light={stageTheme === "light"}
        holdMs={holdMs}
        resetMs={resetMs}
        ringWidth={ringWidth}
        label={zh ? "按住删除" : "Hold to delete"}
        deletedLabel={zh ? "已删除" : "Deleted"}
        ariaLabel={
          zh
            ? `按住 ${seconds} 秒删除项目`
            : `Hold ${seconds} seconds to delete the project`
        }
        messages={{
          holding: zh ? "按住中，松开取消" : "Holding. Release to cancel.",
          cancelled: zh ? "已取消" : "Canceled",
          deleted: zh ? "已删除" : "Deleted",
        }}
        deleted={deleted}
        onConfirm={() => setDeleted(true)}
      />

      {deleted ? (
        <button
          type="button"
          onClick={() => setDeleted(false)}
          className="rounded-full text-xs font-medium"
          style={{ padding: "7px 14px", background: "light-dark(#eceef2, #414249)" }}
          aria-label={zh ? "撤销删除" : "Undo delete"}
        >
          {zh ? "撤销" : "Undo"}
        </button>
      ) : !compact && (
        <p className="max-w-[280px] text-center text-xs leading-relaxed text-muted">
          {zh
            ? "按住按钮或空格键直到进度环走完。松开、移出按钮或按 Esc 取消。"
            : "Hold the button or Space until the ring fills. Release, move away, or press Esc to cancel."}
        </p>
      )}
    </div>
  );
}
