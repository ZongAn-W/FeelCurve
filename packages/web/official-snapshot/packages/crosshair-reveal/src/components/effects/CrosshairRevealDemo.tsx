"use client";

import { defaults } from "../../content/effects/crosshair-reveal/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CrosshairReveal } from "./CrosshairReveal";

export const CrosshairRevealDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="crosshair-reveal" className="w-full" style={{ maxWidth: compact ? 256 : 368 }}>
    <CrosshairReveal
      zh={locale === "zh"}
      grid={readNumber(params, "grid", defaults.grid)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
