"use client";

import { defaults } from "../../content/effects/slide-to-confirm/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SlideToConfirm } from "./SlideToConfirm";

export const SlideToConfirmDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="slide-to-confirm"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 362 }}
  >
    <SlideToConfirm
      zh={locale === "zh"}
      distance={readNumber(params, "distance", defaults.distance)}
      springMs={readNumber(params, "springMs", defaults.springMs)}
      height={readNumber(params, "height", defaults.height)}
    />
  </div>
);
