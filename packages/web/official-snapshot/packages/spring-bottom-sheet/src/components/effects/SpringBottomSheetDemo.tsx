"use client";

import { defaults } from "../../content/effects/spring-bottom-sheet/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SpringBottomSheet } from "./SpringBottomSheet";

export const SpringBottomSheetDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="spring-bottom-sheet"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <SpringBottomSheet
      zh={locale === "zh"}
      snapCount={readNumber(params, "snapCount", defaults.snapCount)}
      stiffness={readNumber(params, "stiffness", defaults.stiffness)}
      damping={readNumber(params, "damping", defaults.damping)}
      compact={compact}
    />
  </div>
);
