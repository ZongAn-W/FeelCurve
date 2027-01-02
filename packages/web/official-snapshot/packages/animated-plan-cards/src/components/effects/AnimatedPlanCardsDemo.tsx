"use client";

import { defaults } from "../../content/effects/animated-plan-cards/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { AnimatedPlanCards } from "./AnimatedPlanCards";

export const AnimatedPlanCardsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="animated-plan-cards"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <AnimatedPlanCards
      zh={locale === "zh"}
      cards={readNumber(params, "cards", defaults.cards)}
        expandMs={readNumber(params, "expandMs", defaults.expandMs)}
        lift={readNumber(params, "lift", defaults.lift)}
    />
  </div>
);
