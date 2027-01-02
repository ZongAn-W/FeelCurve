"use client";
import { defaults } from "../../content/effects/expandable-bento-grid/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ExpandableBentoGrid } from "./ExpandableBentoGrid";
export const ExpandableBentoGridDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="expandable-bento-grid"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ExpandableBentoGrid
      zh={locale === "zh"}
      ratio={readNumber(params, "ratio", defaults.ratio)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
