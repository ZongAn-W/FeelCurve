"use client";

import { defaults } from "../../content/effects/sunrise-clock/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SunriseClock } from "./SunriseClock";

export const SunriseClockDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="sunrise-clock"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 395 }}
  >
    <SunriseClock
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
