"use client";
import { defaults } from "../../content/effects/hanging-badge/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HangingBadge } from "./HangingBadge";
export const HangingBadgeDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="hanging-badge"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <HangingBadge
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
