"use client";

import { defaults } from "../../content/effects/confetti-burst/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ConfettiBurst } from "./ConfettiBurst";

export const ConfettiBurstDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="confetti-burst"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ConfettiBurst
      zh={locale === "zh"}
      count={readNumber(params, "count", defaults.count)}
        spread={readNumber(params, "spread", defaults.spread)}
        life={readNumber(params, "life", defaults.life)}
    />
  </div>
);
