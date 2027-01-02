"use client";

import { defaults } from "../../content/effects/cursor-invert-text/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CursorInvertText } from "./CursorInvertText";

export const CursorInvertTextDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="cursor-invert-text"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <CursorInvertText
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
        softness={readNumber(params, "softness", defaults.softness)}
        ring={readNumber(params, "ring", defaults.ring)}
    />
  </div>
);
