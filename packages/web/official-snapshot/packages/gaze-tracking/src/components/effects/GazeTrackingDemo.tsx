"use client";

import { defaults } from "../../content/effects/gaze-tracking/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { GazeTracking } from "./GazeTracking";

export const GazeTrackingDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="gaze-tracking"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <GazeTracking
      zh={locale === "zh"}
      reach={readNumber(params, "reach", defaults.reach)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
