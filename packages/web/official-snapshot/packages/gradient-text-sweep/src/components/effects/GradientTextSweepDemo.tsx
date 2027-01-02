"use client";

import { defaults } from "../../content/effects/gradient-text-sweep/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { GradientTextSweep } from "./GradientTextSweep";

export const GradientTextSweepDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="gradient-text-sweep"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <GradientTextSweep
      zh={locale === "zh"}
      sweepMs={readNumber(params, "sweepMs", defaults.sweepMs)}
        angle={readNumber(params, "angle", defaults.angle)}
        width={readNumber(params, "width", defaults.width)}
    />
  </div>
);
