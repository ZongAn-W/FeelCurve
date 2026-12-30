"use client";
import { defaults } from "@/content/effects/text-wave/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { TextWave } from "./TextWave";
export const TextWaveDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="text-wave"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <TextWave
      zh={locale === "zh"}
      height={readNumber(params, "height", defaults.height)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
