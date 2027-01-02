"use client";
import { defaults } from "../../content/effects/falling-letters/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FallingLetters } from "./FallingLetters";
export const FallingLettersDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="falling-letters"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <FallingLetters
      zh={locale === "zh"}
      drop={readNumber(params, "drop", defaults.drop)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
