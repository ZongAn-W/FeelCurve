"use client";

import { defaults } from "../../content/effects/scroll-gallery-drift/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollGalleryDrift } from "./ScrollGalleryDrift";

export const ScrollGalleryDriftDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-gallery-drift"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ScrollGalleryDrift
      zh={locale === "zh"}
      drift={readNumber(params, "drift", defaults.drift)}
        gap={readNumber(params, "gap", defaults.gap)}
        cards={readNumber(params, "cards", defaults.cards)}
    />
  </div>
);
