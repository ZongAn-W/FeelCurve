"use client";

import { defaults } from "@/content/effects/image-comparison/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { ImageComparison } from "./ImageComparison";

export const ImageComparisonDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="image-comparison"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <ImageComparison
        zh={locale === "zh"}
        size={readNumber(params, "size", defaults.size)}
        duration={readNumber(params, "duration", defaults.duration)}
        image="radial-gradient(ellipse 90% 66% at 72% 118%, #124053 0 99%, transparent 100%), radial-gradient(ellipse 74% 45% at 12% 77%,#199891 0 99%,transparent 100%),radial-gradient(circle at 66% 32%,#ffefad 0 12%,transparent 12.4%),linear-gradient(#fa9768,#fadaaa 65%,#3086a0 65%)"
      />
    </div>
  );
};
