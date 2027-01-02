"use client";

import { defaults } from "../../content/effects/radar-profile/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RadarProfile } from "./RadarProfile";

export const RadarProfileDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="radar-profile"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <RadarProfile
      compact={compact}
      zh={locale === "zh"}
      thickness={readNumber(params, "thickness", defaults.thickness)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
