"use client";

import { defaults } from "../../content/effects/split-resizer/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SplitResizer } from "./SplitResizer";

export const SplitResizerDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="split-resizer"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <SplitResizer
      zh={locale === "zh"}
      thickness={readNumber(params, "thickness", defaults.thickness)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
