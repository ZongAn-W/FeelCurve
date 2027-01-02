"use client";

import { defaults } from "../../content/effects/aperture-control/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ApertureControl } from "./ApertureControl";

export const ApertureControlDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="aperture-control"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ApertureControl
      compact={compact}
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
