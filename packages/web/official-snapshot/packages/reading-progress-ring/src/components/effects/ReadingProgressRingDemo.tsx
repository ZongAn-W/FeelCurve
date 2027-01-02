"use client";
import { defaults } from "../../content/effects/reading-progress-ring/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ReadingProgressRing } from "./ReadingProgressRing";
export const ReadingProgressRingDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="reading-progress-ring"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 400 }}
  >
    <ReadingProgressRing
      zh={locale === "zh"}
      compact={compact}
      width={readNumber(params, "width", defaults.width)}
      distance={readNumber(params, "distance", defaults.distance)}
    />
  </div>
);
