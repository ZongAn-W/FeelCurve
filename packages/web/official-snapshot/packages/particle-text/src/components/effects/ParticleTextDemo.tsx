"use client";

import { defaults } from "../../content/effects/particle-text/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ParticleText } from "./ParticleText";

export const ParticleTextDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="particle-text"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ParticleText
      zh={locale === "zh"}
      count={readNumber(params, "count", defaults.count)}
        gatherMs={readNumber(params, "gatherMs", defaults.gatherMs)}
        scatter={readNumber(params, "scatter", defaults.scatter)}
    />
  </div>
);
