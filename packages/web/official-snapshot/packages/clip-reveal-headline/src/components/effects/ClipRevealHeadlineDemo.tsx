"use client";

import { defaults } from "../../content/effects/clip-reveal-headline/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ClipRevealHeadline } from "./ClipRevealHeadline";

export const ClipRevealHeadlineDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="clip-reveal-headline"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ClipRevealHeadline
      zh={locale === "zh"}
      split={readNumber(params, "split", defaults.split)}
        lineWidth={readNumber(params, "lineWidth", defaults.lineWidth)}
        handleSize={readNumber(params, "handleSize", defaults.handleSize)}
    />
  </div>
);
