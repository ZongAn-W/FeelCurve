"use client";

import { defaults } from "../../content/effects/disc-carousel/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { DiscCarousel } from "./DiscCarousel";

export const DiscCarouselDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="disc-carousel" className="w-full" style={{ maxWidth: compact ? 264 : 376 }}>
    <DiscCarousel
      zh={locale === "zh"}
      tilt={readNumber(params, "tilt", defaults.tilt)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
