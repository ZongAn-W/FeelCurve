"use client";
import { defaults } from "../../content/effects/bubble-collisions/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { BubbleCollisions } from "./BubbleCollisions";
export const BubbleCollisionsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="bubble-collisions"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <BubbleCollisions
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
