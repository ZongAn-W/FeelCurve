"use client";
import { defaults } from "../../content/effects/number-stepper/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { NumberStepper } from "./NumberStepper";
export const NumberStepperDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="number-stepper"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <NumberStepper
      zh={locale === "zh"}
      step={readNumber(params, "step", defaults.step)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
