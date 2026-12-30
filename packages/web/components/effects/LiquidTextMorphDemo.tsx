"use client";
import { defaults } from "@/content/effects/liquid-text-morph/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { LiquidTextMorph } from "./LiquidTextMorph";
export const LiquidTextMorphDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="liquid-text-morph"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <LiquidTextMorph
      zh={locale === "zh"}
      blur={readNumber(params, "blur", defaults.blur)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
