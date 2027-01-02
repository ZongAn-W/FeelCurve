"use client";

import { defaults } from "../../content/effects/type-pressure/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TypePressure } from "./TypePressure";

export const TypePressureDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="type-pressure"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <TypePressure
      zh={locale === "zh"}
      depth={readNumber(params, "depth", defaults.depth)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
