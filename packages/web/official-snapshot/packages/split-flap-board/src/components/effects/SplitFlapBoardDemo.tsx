"use client";

import { defaults } from "../../content/effects/split-flap-board/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SplitFlapBoard } from "./SplitFlapBoard";

export const SplitFlapBoardDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="split-flap-board"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <SplitFlapBoard
      zh={locale === "zh"}
      flipMs={readNumber(params, "flipMs", defaults.flipMs)}
        stagger={readNumber(params, "stagger", defaults.stagger)}
        chars={readNumber(params, "chars", defaults.chars)}
    />
  </div>
);
