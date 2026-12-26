"use client";

import type { CSSProperties } from "react";
import { LiquidGlassButton } from "@/components/effects/LiquidGlassButton";
import { GLASS } from "@/content/effects/liquid-glass-button/constants";
import {
  readBool,
  readNumber,
  type Params,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

/* Soft aurora light field in the same ink / iris / cyan family as the site. */
const AURORA_BACKDROP: CSSProperties = {
  background: [
    "linear-gradient(116deg, rgba(255,255,255,0) 34%, rgba(255,255,255,0.12) 47%, rgba(255,255,255,0) 59%)",
    "radial-gradient(120% 92% at 86% -8%, rgba(96,165,250,0.82) 0%, rgba(96,165,250,0) 56%)",
    "radial-gradient(92% 122% at 2% 104%, rgba(79,70,229,0.98) 0%, rgba(79,70,229,0) 64%)",
    "radial-gradient(72% 104% at 86% 94%, rgba(192,132,252,0.78) 0%, rgba(192,132,252,0) 62%)",
    "radial-gradient(56% 88% at 24% 12%, rgba(34,211,238,0.46) 0%, rgba(34,211,238,0) 66%)",
    "linear-gradient(152deg, #050612 0%, #0a0f27 48%, #060712 100%)",
  ].join(", "),
};

export function LiquidGlassButtonDemo({
  params,
  locale,
  compact = false,
}: {
  params: Params;
  locale: Locale;
  compact?: boolean;
}) {
  const blur = readNumber(params, "blur", GLASS.defaults.blur);
  const tint = readNumber(params, "tint", GLASS.defaults.tint);
  const bounce = readNumber(params, "bounce", GLASS.defaults.bounce);
  const highlight = readBool(params, "highlight", GLASS.defaults.highlight);
  const zh = locale === "zh";

  return (
    <div
      data-demo="liquid-glass-button-stage"
      data-compact={compact || undefined}
      className="flex w-full max-w-[480px] flex-col items-center gap-3"
    >
      <div
        data-active-pattern="aurora"
        className={`relative w-full overflow-hidden rounded-[28px] ${compact ? "aspect-[16/9]" : "aspect-[4/3]"}`}
        style={{
          isolation: "isolate",
          boxShadow:
            "0 26px 56px -28px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2), inset 0 0 0 1px rgba(255, 255, 255, 0.07)",
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={AURORA_BACKDROP}
        />
        <div className="absolute inset-0 grid grid-cols-1 place-items-center px-4">
          <LiquidGlassButton
            title={zh ? "查看消息" : "View messages"}
            subtitle={zh ? "3 条新消息 · 刚刚" : "3 new messages · Just now"}
            blur={blur}
            tint={tint}
            bounce={bounce}
            highlight={highlight}
          />
        </div>
      </div>

      {!compact && (
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
          {zh
            ? "按住按钮 · 松手看果冻回弹"
            : "Press and hold · release to feel it wobble"}
        </p>
      )}
    </div>
  );
}
