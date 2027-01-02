"use client";

import { useState } from "react";
import { defaults } from "../../content/effects/hue-wheel/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HueWheel } from "./HueWheel";

export const HueWheelDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, set] = useState(210);
  return (
    <div
      data-demo="hue-wheel"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 380 }}
    >
      <HueWheel
        compact={compact}
        zh={locale === "zh"}
        thickness={readNumber(params, "thickness", defaults.thickness)}
        duration={readNumber(params, "duration", defaults.duration)}
        value={value}
        onChange={set}
      />
    </div>
  );
};
