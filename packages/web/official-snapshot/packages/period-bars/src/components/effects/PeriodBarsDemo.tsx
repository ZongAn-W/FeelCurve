"use client";

import { defaults } from "../../content/effects/period-bars/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PeriodBars } from "./PeriodBars";

export const PeriodBarsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="period-bars"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <PeriodBars
      compact={compact}
      zh={locale === "zh"}
      height={readNumber(params, "height", defaults.height)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
