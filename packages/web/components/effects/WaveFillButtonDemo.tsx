"use client";
import { defaults } from "@/content/effects/wave-fill-button/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { WaveFillButton } from "./WaveFillButton";
export const WaveFillButtonDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="wave-fill-button"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <WaveFillButton
      zh={locale === "zh"}
      height={readNumber(params, "height", defaults.height)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
