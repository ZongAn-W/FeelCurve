"use client";
import { defaults } from "../../content/effects/image-blinds/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ImageBlinds } from "./ImageBlinds";
export const ImageBlindsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="image-blinds"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ImageBlinds
      zh={locale === "zh"}
      count={readNumber(params, "count", defaults.count)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
