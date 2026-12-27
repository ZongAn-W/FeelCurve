"use client";

import { useState } from "react";
import { JellyToggle } from "@/components/effects/JellyToggle";
import { JELLY } from "@/content/effects/jelly-toggle/constants";
import { readNumber, type Params } from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

type JellyToggleDemoProps = {
  params: Params;
  locale: Locale;
  compact?: boolean;
};

export function JellyToggleDemo({
  params,
  locale,
  compact = false,
}: JellyToggleDemoProps) {
  const duration = readNumber(params, "duration", JELLY.defaults.duration);
  const stretch = readNumber(params, "stretch", JELLY.defaults.stretch);
  const maxStretch = readNumber(params, "maxStretch", JELLY.defaults.maxStretch);
  const dragSlop = readNumber(params, "dragSlop", JELLY.defaults.dragSlop);

  const [on, setOn] = useState(false);
  const zh = locale === "zh";

  return (
    <div
      data-demo="jelly-toggle"
      data-compact={compact || undefined}
      className={
        compact
          ? "flex w-full flex-col items-center justify-center gap-6 px-6 py-8"
          : "mx-auto flex min-h-[280px] w-full max-w-[360px] flex-col items-center justify-center gap-8 px-6 py-10"
      }
    >
      <div className="flex flex-col items-center gap-5">
        <span className="demoControl rounded-full">
          <JellyToggle
            checked={on}
            onChange={setOn}
            label={zh ? "通知提醒" : "Notifications"}
            duration={duration}
            stretch={stretch}
            maxStretch={maxStretch}
            dragSlop={dragSlop}
          />
        </span>
        <p className="text-xs font-medium text-ink" aria-live="polite">
          {on ? (zh ? "已开启" : "On") : zh ? "已关闭" : "Off"}
        </p>
      </div>

      {!compact && (
        <p className="text-center text-xs text-muted">
          {zh ? "拖动滑块、轻点或按空格键切换" : "Drag, tap, or press Space to toggle."}
        </p>
      )}
    </div>
  );
}
