"use client";

import { defaults } from "../../content/effects/swipe-to-delete/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SwipeToDelete } from "./SwipeToDelete";

export const SwipeToDeleteDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="swipe-to-delete"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <SwipeToDelete
      zh={locale === "zh"}
      threshold={readNumber(params, "threshold", defaults.threshold)}
        height={readNumber(params, "height", defaults.height)}
        snapMs={readNumber(params, "snapMs", defaults.snapMs)}
    />
  </div>
);
