"use client";

import { defaults } from "../../content/effects/floating-label-input/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FloatingLabelInput } from "./FloatingLabelInput";

export const FloatingLabelInputDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="floating-label-input"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <FloatingLabelInput
      zh={locale === "zh"}
      offset={readNumber(params, "offset", defaults.offset)}
        duration={readNumber(params, "duration", defaults.duration)}
        labelSize={readNumber(params, "labelSize", defaults.labelSize)}
    />
  </div>
);
