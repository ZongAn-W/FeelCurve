"use client";

import { defaults } from "../../content/effects/scroll-velocity-skew/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollVelocitySkew } from "./ScrollVelocitySkew";

export const ScrollVelocitySkewDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-velocity-skew"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ScrollVelocitySkew
      zh={locale === "zh"}
      maxSkew={readNumber(params, "maxSkew", defaults.maxSkew)}
        damping={readNumber(params, "damping", defaults.damping)}
        items={readNumber(params, "items", defaults.items)}
    />
  </div>
);
