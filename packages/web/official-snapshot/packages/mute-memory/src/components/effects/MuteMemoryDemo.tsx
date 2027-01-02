"use client";

import { defaults } from "../../content/effects/mute-memory/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MuteMemory } from "./MuteMemory";

export const MuteMemoryDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="mute-memory"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <MuteMemory
      zh={locale === "zh"}
      thickness={readNumber(params, "thickness", defaults.thickness)}
      duration={readNumber(params, "duration", defaults.duration)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      amplitude={readNumber(params, "amplitude", defaults.amplitude)}
      memory={readNumber(params, "memory", defaults.memory)}
    />
  </div>
);
