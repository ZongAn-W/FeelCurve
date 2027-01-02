"use client";

import { defaults } from "../../content/effects/image-magnifier/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ImageMagnifier } from "./ImageMagnifier";

export const ImageMagnifierDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="image-magnifier"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 396 }}
    >
      <ImageMagnifier
        compact={compact}
        zh={locale === "zh"}
        zoom={readNumber(params, "zoom", defaults.zoom)}
        duration={readNumber(params, "duration", defaults.duration)}
      />
    </div>
  );
};
