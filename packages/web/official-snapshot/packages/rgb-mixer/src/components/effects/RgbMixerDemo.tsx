"use client";

import { useState } from "react";
import { defaults } from "../../content/effects/rgb-mixer/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RgbMixer } from "./RgbMixer";

export const RgbMixerDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, set] = useState([100, 150, 200]);
  return (
    <div
      data-demo="rgb-mixer"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 350 }}
    >
      <RgbMixer
        compact={compact}
        zh={locale === "zh"}
        step={readNumber(params, "step", defaults.step)}
        duration={readNumber(params, "duration", defaults.duration)}
        value={value}
        onChange={set}
      />
    </div>
  );
};
