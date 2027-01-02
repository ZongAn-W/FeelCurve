"use client";

import { defaults } from "../../content/effects/noise-dissolve/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { NoiseDissolve } from "./NoiseDissolve";

export const NoiseDissolveDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="noise-dissolve" className="w-full" style={{ maxWidth: compact ? 268 : 408 }}>
    <NoiseDissolve
      zh={locale === "zh"}
      roughness={readNumber(params, "roughness", defaults.roughness)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
