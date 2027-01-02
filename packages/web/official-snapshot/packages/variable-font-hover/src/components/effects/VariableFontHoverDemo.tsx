"use client";

import { defaults } from "../../content/effects/variable-font-hover/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { VariableFontHover } from "./VariableFontHover";

export const VariableFontHoverDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="variable-font-hover"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <VariableFontHover
      zh={locale === "zh"}
      weight={readNumber(params, "weight", defaults.weight)}
        stretch={readNumber(params, "stretch", defaults.stretch)}
        duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
