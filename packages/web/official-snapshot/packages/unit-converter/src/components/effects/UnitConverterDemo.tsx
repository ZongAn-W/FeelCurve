"use client";

import { defaults } from "../../content/effects/unit-converter/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { UnitConverter } from "./UnitConverter";

export const UnitConverterDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="unit-converter"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <UnitConverter
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
      pause={readNumber(params, "pause", defaults.pause)}
      precision={readNumber(params, "precision", defaults.precision)}
    />
  </div>
);
