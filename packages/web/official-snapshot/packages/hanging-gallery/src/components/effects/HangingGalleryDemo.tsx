"use client";

import { defaults } from "../../content/effects/hanging-gallery/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HangingGallery } from "./HangingGallery";

export const HangingGalleryDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="hanging-gallery" className="w-full" style={{ maxWidth: compact ? 268 : 386 }}>
    <HangingGallery
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
