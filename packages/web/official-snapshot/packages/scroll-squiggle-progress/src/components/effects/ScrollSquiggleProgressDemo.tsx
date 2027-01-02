"use client";

import { defaults } from "../../content/effects/scroll-squiggle-progress/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollSquiggleProgress } from "./ScrollSquiggleProgress";

export const ScrollSquiggleProgressDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-squiggle-progress"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ScrollSquiggleProgress
      zh={locale === "zh"}
      amplitude={readNumber(params, "amplitude", defaults.amplitude)}
        wavelength={readNumber(params, "wavelength", defaults.wavelength)}
        stroke={readNumber(params, "stroke", defaults.stroke)}
    />
  </div>
);
