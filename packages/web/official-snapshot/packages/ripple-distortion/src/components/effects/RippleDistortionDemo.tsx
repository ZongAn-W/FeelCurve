"use client";

import { defaults } from "../../content/effects/ripple-distortion/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RippleDistortion } from "./RippleDistortion";

export const RippleDistortionDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="ripple-distortion"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <RippleDistortion
      zh={locale === "zh"}
      ripples={readNumber(params, "ripples", defaults.ripples)}
        amplitude={readNumber(params, "amplitude", defaults.amplitude)}
        decay={readNumber(params, "decay", defaults.decay)}
    />
  </div>
);
