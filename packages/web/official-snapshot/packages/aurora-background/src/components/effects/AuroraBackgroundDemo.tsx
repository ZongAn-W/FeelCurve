"use client";

import { defaults } from "../../content/effects/aurora-background/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { AuroraBackground } from "./AuroraBackground";

export const AuroraBackgroundDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="aurora-background"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <AuroraBackground
      zh={locale === "zh"}
      speed={readNumber(params, "speed", defaults.speed)}
        bands={readNumber(params, "bands", defaults.bands)}
        height={readNumber(params, "height", defaults.height)}
    />
  </div>
);
