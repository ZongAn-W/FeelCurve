"use client";

import { defaults } from "../../content/effects/image-comparison/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { alpine } from "./studio-art";
import { ImageComparison } from "./ImageComparison";

export const ImageComparisonDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="image-comparison"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 408 }}
    >
      <ImageComparison
        zh={locale === "zh"}
        size={readNumber(params, "size", defaults.size)}
        duration={readNumber(params, "duration", defaults.duration)}
        image={alpine + " center / cover"}
      />
    </div>
  );
};
