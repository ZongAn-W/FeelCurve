"use client";
import { defaults } from "../../content/effects/pixel-dissolve/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PixelDissolve } from "./PixelDissolve";
export const PixelDissolveDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="pixel-dissolve"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 396 }}
  >
    <PixelDissolve
      zh={locale === "zh"}
      spread={readNumber(params, "spread", defaults.spread)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
