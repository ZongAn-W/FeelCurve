"use client";
import { defaults } from "../../content/effects/vinyl-player/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { VinylPlayer } from "./VinylPlayer";
export const VinylPlayerDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="vinyl-player"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 372 }}
  >
    <VinylPlayer
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
