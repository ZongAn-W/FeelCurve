"use client";

import { defaults } from "../../content/effects/shortcut-recorder/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ShortcutRecorder } from "./ShortcutRecorder";

export const ShortcutRecorderDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="shortcut-recorder"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ShortcutRecorder
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      tilt={readNumber(params, "tilt", defaults.tilt)}
    />
  </div>
);
