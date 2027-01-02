"use client";

import { defaults } from "../../content/effects/scene-presets/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScenePresets } from "./ScenePresets";

export const ScenePresetsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scene-presets"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <ScenePresets
      compact={compact}
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
