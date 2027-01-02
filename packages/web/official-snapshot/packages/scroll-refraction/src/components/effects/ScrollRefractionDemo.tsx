"use client";

import { defaults } from "../../content/effects/scroll-refraction/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollRefraction } from "./ScrollRefraction";

export const ScrollRefractionDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="scroll-refraction" className="w-full" style={{ maxWidth: compact ? 268 : 400 }}>
    <ScrollRefraction
      zh={locale === "zh"}
      dispersion={readNumber(params, "dispersion", defaults.dispersion)}
      distance={readNumber(params, "distance", defaults.distance)}
    />
  </div>
);
