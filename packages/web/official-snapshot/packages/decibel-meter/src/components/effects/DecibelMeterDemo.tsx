"use client";

import { defaults } from "../../content/effects/decibel-meter/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { DecibelMeter } from "./DecibelMeter";

export const DecibelMeterDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="decibel-meter"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <DecibelMeter
      zh={locale === "zh"}
      arc={readNumber(params, "arc", defaults.arc)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
