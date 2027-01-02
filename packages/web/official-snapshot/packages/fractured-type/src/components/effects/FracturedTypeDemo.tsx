"use client";

import { defaults } from "../../content/effects/fractured-type/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FracturedType } from "./FracturedType";

export const FracturedTypeDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="fractured-type" className="w-full" style={{ maxWidth: compact ? 268 : 396 }}>
    <FracturedType
      zh={locale === "zh"}
      gap={readNumber(params, "gap", defaults.gap)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
