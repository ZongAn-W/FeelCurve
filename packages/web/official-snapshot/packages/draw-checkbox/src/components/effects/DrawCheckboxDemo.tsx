"use client";

import { defaults } from "../../content/effects/draw-checkbox/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { DrawCheckbox } from "./DrawCheckbox";

export const DrawCheckboxDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="draw-checkbox"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <DrawCheckbox
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
        drawMs={readNumber(params, "drawMs", defaults.drawMs)}
        bounce={readNumber(params, "bounce", defaults.bounce)}
    />
  </div>
);
