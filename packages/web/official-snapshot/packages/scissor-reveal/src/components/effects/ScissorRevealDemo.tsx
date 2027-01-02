"use client";

import { defaults } from "../../content/effects/scissor-reveal/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScissorReveal } from "./ScissorReveal";

export const ScissorRevealDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="scissor-reveal" className="w-full" style={{ maxWidth: compact ? 268 : 392 }}>
    <ScissorReveal
      zh={locale === "zh"}
      threshold={readNumber(params, "threshold", defaults.threshold)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
