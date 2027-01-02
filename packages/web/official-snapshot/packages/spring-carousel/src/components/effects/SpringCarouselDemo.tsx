"use client";

import { defaults } from "../../content/effects/spring-carousel/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SpringCarousel } from "./SpringCarousel";

export const SpringCarouselDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="spring-carousel"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <SpringCarousel
      zh={locale === "zh"}
      cardCount={readNumber(params, "cardCount", defaults.cardCount)}
      gap={readNumber(params, "gap", defaults.gap)}
      stiffness={readNumber(params, "stiffness", defaults.stiffness)}
      compact={compact}
    />
  </div>
);
