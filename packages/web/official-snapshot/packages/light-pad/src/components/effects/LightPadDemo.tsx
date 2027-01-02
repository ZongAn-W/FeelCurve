"use client";

import { defaults } from "../../content/effects/light-pad/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { LightPad } from "./LightPad";

export const LightPadDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="light-pad"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 338 }}
  >
    <LightPad
      compact={compact}
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
