"use client";

import { defaults } from "../../content/effects/view-flip/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ViewFlip } from "./ViewFlip";

export const ViewFlipDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="view-flip"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ViewFlip
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
