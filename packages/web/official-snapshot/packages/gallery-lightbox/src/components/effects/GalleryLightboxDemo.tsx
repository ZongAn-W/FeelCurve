"use client";

import { defaults } from "../../content/effects/gallery-lightbox/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { GalleryLightbox } from "./GalleryLightbox";

export const GalleryLightboxDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="gallery-lightbox"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 372 }}
  >
    <GalleryLightbox
      zh={locale === "zh"}
      zoom={readNumber(params, "zoom", defaults.zoom)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
