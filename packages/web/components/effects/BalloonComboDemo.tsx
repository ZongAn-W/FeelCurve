"use client";

import { defaults } from "@/content/effects/balloon-combo/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { BalloonCombo } from "./BalloonCombo";

export const BalloonComboDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="balloon-combo"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <BalloonCombo
      zh={locale === "zh"}
      spread={readNumber(params, "spread", defaults.spread)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
