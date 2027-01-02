"use client";
import { defaults } from "../../content/effects/card-shuffle/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CardShuffle } from "./CardShuffle";
export const CardShuffleDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="card-shuffle"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <CardShuffle
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
