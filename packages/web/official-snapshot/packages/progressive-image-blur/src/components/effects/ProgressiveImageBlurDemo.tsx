"use client";

import { defaults } from "../../content/effects/progressive-image-blur/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ProgressiveImageBlur } from "./ProgressiveImageBlur";

export const ProgressiveImageBlurDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="progressive-image-blur"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ProgressiveImageBlur
      zh={locale === "zh"}
      blur={readNumber(params, "blur", defaults.blur)}
        duration={readNumber(params, "duration", defaults.duration)}
        scale={readNumber(params, "scale", defaults.scale)}
    />
  </div>
);
