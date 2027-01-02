"use client";
import { defaults } from "../../content/effects/scroll-path-drawing/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollPathDrawing } from "./ScrollPathDrawing";
export const ScrollPathDrawingDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-path-drawing"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 400 }}
  >
    <ScrollPathDrawing
      zh={locale === "zh"}
      compact={compact}
      width={readNumber(params, "width", defaults.width)}
      distance={readNumber(params, "distance", defaults.distance)}
    />
  </div>
);
