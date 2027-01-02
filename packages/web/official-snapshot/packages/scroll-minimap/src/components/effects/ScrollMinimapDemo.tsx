"use client";

import { defaults } from "../../content/effects/scroll-minimap/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollMinimap } from "./ScrollMinimap";

export const ScrollMinimapDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="scroll-minimap" className="w-full" style={{ maxWidth: compact ? 268 : 392 }}>
    <ScrollMinimap
      zh={locale === "zh"}
      compact={compact}
      width={readNumber(params, "width", defaults.width)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
