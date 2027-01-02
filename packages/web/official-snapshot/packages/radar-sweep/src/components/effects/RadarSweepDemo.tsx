"use client";

import { defaults } from "../../content/effects/radar-sweep/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RadarSweep } from "./RadarSweep";

export const RadarSweepDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="radar-sweep"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <RadarSweep
      compact={compact}
      zh={locale === "zh"}
      beam={readNumber(params, "beam", defaults.beam)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
