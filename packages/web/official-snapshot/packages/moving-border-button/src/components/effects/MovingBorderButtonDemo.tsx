"use client";

import { defaults } from "../../content/effects/moving-border-button/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MovingBorderButton } from "./MovingBorderButton";

export const MovingBorderButtonDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="moving-border-button"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 196 : 226 }}
  >
    <MovingBorderButton
      zh={locale === "zh"}
      speed={readNumber(params, "speed", defaults.speed)}
      thickness={readNumber(params, "thickness", defaults.thickness)}
      corner={readNumber(params, "corner", defaults.corner)}
    />
  </div>
);
