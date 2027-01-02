"use client";

import { useState } from "react";
import { defaults } from "../../content/effects/mood-slider/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MoodSlider } from "./MoodSlider";

export const MoodSliderDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, set] = useState(3);
  return (
    <div
      data-demo="mood-slider"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <MoodSlider
        zh={locale === "zh"}
        curve={readNumber(params, "curve", defaults.curve)}
        duration={readNumber(params, "duration", defaults.duration)}
        value={value}
        onChange={set}
      />
    </div>
  );
};
