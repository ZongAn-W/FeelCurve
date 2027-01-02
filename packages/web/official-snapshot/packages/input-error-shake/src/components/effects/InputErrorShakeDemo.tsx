"use client";

import { defaults } from "../../content/effects/input-error-shake/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { InputErrorShake } from "./InputErrorShake";

export const InputErrorShakeDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="input-error-shake"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <InputErrorShake
      zh={locale === "zh"}
      shakes={readNumber(params, "shakes", defaults.shakes)}
      amp={readNumber(params, "amp", defaults.amp)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
