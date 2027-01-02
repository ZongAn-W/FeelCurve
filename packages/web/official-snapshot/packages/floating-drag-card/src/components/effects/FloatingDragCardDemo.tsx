"use client";
import { defaults } from "../../content/effects/floating-drag-card/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FloatingDragCard } from "./FloatingDragCard";
export const FloatingDragCardDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="floating-drag-card"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <FloatingDragCard
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
