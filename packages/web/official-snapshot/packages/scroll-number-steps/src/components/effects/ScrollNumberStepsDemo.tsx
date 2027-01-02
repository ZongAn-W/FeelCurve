"use client";

import { defaults } from "../../content/effects/scroll-number-steps/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollNumberSteps } from "./ScrollNumberSteps";

export const ScrollNumberStepsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-number-steps"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ScrollNumberSteps
      zh={locale === "zh"}
      steps={readNumber(params, "steps", defaults.steps)}
        threshold={readNumber(params, "threshold", defaults.threshold)}
        transition={readNumber(params, "transition", defaults.transition)}
    />
  </div>
);
