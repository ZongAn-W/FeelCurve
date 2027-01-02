"use client";

import { defaults } from "../../content/effects/multi-select-menu/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MultiSelectMenu } from "./MultiSelectMenu";

export const MultiSelectMenuDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="multi-select-menu"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <MultiSelectMenu
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
