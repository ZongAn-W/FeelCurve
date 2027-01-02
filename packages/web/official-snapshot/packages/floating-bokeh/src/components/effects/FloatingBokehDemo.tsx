"use client";
import { defaults } from "../../content/effects/floating-bokeh/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FloatingBokeh } from "./FloatingBokeh";
export const FloatingBokehDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="floating-bokeh"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <FloatingBokeh
      zh={locale === "zh"}
      blur={readNumber(params, "blur", defaults.blur)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
