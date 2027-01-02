"use client";

import { defaults } from "../../content/effects/text-sticker-highlight/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TextStickerHighlight } from "./TextStickerHighlight";

export const TextStickerHighlightDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="text-sticker-highlight"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <TextStickerHighlight
      zh={locale === "zh"}
      duration={readNumber(params, "duration", defaults.duration)}
        thickness={readNumber(params, "thickness", defaults.thickness)}
        skew={readNumber(params, "skew", defaults.skew)}
    />
  </div>
);
