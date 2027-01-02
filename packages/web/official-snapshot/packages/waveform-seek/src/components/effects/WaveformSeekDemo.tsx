"use client";

import { defaults } from "../../content/effects/waveform-seek/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { WaveformSeek } from "./WaveformSeek";

export const WaveformSeekDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="waveform-seek"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 374 }}
  >
    <WaveformSeek
      zh={locale === "zh"}
      height={readNumber(params, "height", defaults.height)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
