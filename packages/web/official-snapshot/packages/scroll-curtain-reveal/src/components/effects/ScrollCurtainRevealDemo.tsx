"use client";

import { defaults } from "../../content/effects/scroll-curtain-reveal/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollCurtainReveal } from "./ScrollCurtainReveal";

export const ScrollCurtainRevealDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-curtain-reveal"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ScrollCurtainReveal
      zh={locale === "zh"}
      panels={readNumber(params, "panels", defaults.panels)}
        maxGap={readNumber(params, "maxGap", defaults.maxGap)}
        fold={readNumber(params, "fold", defaults.fold)}
    />
  </div>
);
