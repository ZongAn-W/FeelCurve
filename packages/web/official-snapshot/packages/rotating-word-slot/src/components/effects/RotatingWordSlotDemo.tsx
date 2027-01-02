"use client";

import { defaults } from "../../content/effects/rotating-word-slot/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RotatingWordSlot } from "./RotatingWordSlot";

export const RotatingWordSlotDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="rotating-word-slot"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <RotatingWordSlot
      zh={locale === "zh"}
      holdMs={readNumber(params, "holdMs", defaults.holdMs)}
        slideMs={readNumber(params, "slideMs", defaults.slideMs)}
        count={readNumber(params, "count", defaults.count)}
    />
  </div>
);
