"use client";

import { defaults } from "../../content/effects/trend-inspector/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TrendInspector } from "./TrendInspector";

export const TrendInspectorDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="trend-inspector"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <TrendInspector
        zh={locale === "zh"}
        radius={readNumber(params, "radius", defaults.radius)}
        duration={readNumber(params, "duration", defaults.duration)}
        values={[34, 52, 46, 78, 60, 68, 89]}
      />
    </div>
  );
};
