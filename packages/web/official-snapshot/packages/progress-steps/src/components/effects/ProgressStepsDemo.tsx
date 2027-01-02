"use client";

import { defaults } from "../../content/effects/progress-steps/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ProgressSteps } from "./ProgressSteps";

export const ProgressStepsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="progress-steps"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ProgressSteps
      zh={locale === "zh"}
      steps={readNumber(params, "steps", defaults.steps)}
        lineMs={readNumber(params, "lineMs", defaults.lineMs)}
        nodeSize={readNumber(params, "nodeSize", defaults.nodeSize)}
    />
  </div>
);
