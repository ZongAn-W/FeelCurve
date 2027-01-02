"use client";
import { defaults } from "../../content/effects/animated-contours/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { AnimatedContours } from "./AnimatedContours";
export const AnimatedContoursDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="animated-contours"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <AnimatedContours
      zh={locale === "zh"}
      height={readNumber(params, "height", defaults.height)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
