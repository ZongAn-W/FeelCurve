"use client";
import { defaults } from "../../content/effects/horizontal-scroll-gallery/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HorizontalScrollGallery } from "./HorizontalScrollGallery";
export const HorizontalScrollGalleryDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="horizontal-scroll-gallery"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 400 }}
  >
    <HorizontalScrollGallery
      zh={locale === "zh"}
      compact={compact}
      gap={readNumber(params, "gap", defaults.gap)}
      distance={readNumber(params, "distance", defaults.distance)}
    />
  </div>
);
