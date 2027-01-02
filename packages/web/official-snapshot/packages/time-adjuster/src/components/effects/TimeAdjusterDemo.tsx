"use client";

import { defaults } from "../../content/effects/time-adjuster/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TimeAdjuster } from "./TimeAdjuster";

export const TimeAdjusterDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="time-adjuster"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <TimeAdjuster
      compact={compact}
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
