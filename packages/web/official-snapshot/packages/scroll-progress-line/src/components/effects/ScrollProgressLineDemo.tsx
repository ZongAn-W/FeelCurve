"use client";

import { defaults } from "../../content/effects/scroll-progress-line/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollProgressLine } from "./ScrollProgressLine";

export const ScrollProgressLineDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-progress-line"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ScrollProgressLine
      zh={locale === "zh"}
      height={readNumber(params, "height", defaults.height)}
        smooth={readNumber(params, "smooth", defaults.smooth)}
        glow={readNumber(params, "glow", defaults.glow)}
    />
  </div>
);
