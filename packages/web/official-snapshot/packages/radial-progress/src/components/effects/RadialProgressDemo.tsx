"use client";

import { defaults } from "../../content/effects/radial-progress/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RadialProgress } from "./RadialProgress";

export const RadialProgressDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="radial-progress"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <RadialProgress
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
        stroke={readNumber(params, "stroke", defaults.stroke)}
        tickMs={readNumber(params, "tickMs", defaults.tickMs)}
    />
  </div>
);
