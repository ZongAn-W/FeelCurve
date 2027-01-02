"use client";

import { defaults } from "../../content/effects/spotlight-grid/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SpotlightGrid } from "./SpotlightGrid";

export const SpotlightGridDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="spotlight-grid"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <SpotlightGrid
      zh={locale === "zh"}
      cell={readNumber(params, "cell", defaults.cell)}
        radius={readNumber(params, "radius", defaults.radius)}
        intensity={readNumber(params, "intensity", defaults.intensity)}
    />
  </div>
);
