"use client";

import { defaults } from "../../content/effects/composition-grid/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CompositionGrid } from "./CompositionGrid";

export const CompositionGridDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="composition-grid"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 404 }}
  >
    <CompositionGrid
      compact={compact}
      zh={locale === "zh"}
      thickness={readNumber(params, "thickness", defaults.thickness)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
