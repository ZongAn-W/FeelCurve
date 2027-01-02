"use client";

import { defaults } from "../../content/effects/segmented-slider/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SegmentedSlider } from "./SegmentedSlider";

export const SegmentedSliderDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="segmented-slider"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <SegmentedSlider
      zh={locale === "zh"}
      duration={readNumber(params, "duration", defaults.duration)}
        segments={readNumber(params, "segments", defaults.segments)}
        height={readNumber(params, "height", defaults.height)}
    />
  </div>
);
