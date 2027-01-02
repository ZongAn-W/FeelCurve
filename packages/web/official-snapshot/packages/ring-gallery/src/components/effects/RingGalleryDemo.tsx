"use client";
import { defaults } from "../../content/effects/ring-gallery/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RingGallery } from "./RingGallery";
export const RingGalleryDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="ring-gallery"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <RingGallery
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
