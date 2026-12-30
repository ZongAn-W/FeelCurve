"use client";
import { defaults } from "@/content/effects/image-trail/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { ImageTrail } from "./ImageTrail";
export const ImageTrailDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="image-trail"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ImageTrail
      zh={locale === "zh"}
      spacing={readNumber(params, "spacing", defaults.spacing)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
