"use client";
import { defaults } from "@/content/effects/card-fan/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { CardFan } from "./CardFan";
export const CardFanDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="card-fan"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <CardFan
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
