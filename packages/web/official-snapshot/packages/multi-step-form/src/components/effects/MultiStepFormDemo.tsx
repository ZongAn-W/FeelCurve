"use client";

import { defaults } from "../../content/effects/multi-step-form/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MultiStepForm } from "./MultiStepForm";

export const MultiStepFormDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="multi-step-form"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <MultiStepForm
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
