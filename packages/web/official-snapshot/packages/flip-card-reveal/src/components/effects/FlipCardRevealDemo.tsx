"use client";

import { defaults } from "../../content/effects/flip-card-reveal/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FlipCardReveal } from "./FlipCardReveal";

export const FlipCardRevealDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="flip-card-reveal"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <FlipCardReveal
      zh={locale === "zh"}
      flipMs={readNumber(params, "flipMs", defaults.flipMs)}
        perspective={readNumber(params, "perspective", defaults.perspective)}
        lift={readNumber(params, "lift", defaults.lift)}
    />
  </div>
);
