"use client";
import { defaults } from "../../content/effects/floating-toolbar/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FloatingToolbar } from "./FloatingToolbar";
export const FloatingToolbarDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="floating-toolbar"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <FloatingToolbar
      zh={locale === "zh"}
      gap={readNumber(params, "gap", defaults.gap)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
