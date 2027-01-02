"use client";

import { defaults } from "../../content/effects/corner-peel/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CornerPeel } from "./CornerPeel";

export const CornerPeelDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="corner-peel"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <CornerPeel
      zh={locale === "zh"}
      corner={readNumber(params, "corner", defaults.corner)}
        peel={readNumber(params, "peel", defaults.peel)}
        springMs={readNumber(params, "springMs", defaults.springMs)}
    />
  </div>
);
