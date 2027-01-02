"use client";

import { defaults } from "../../content/effects/split-save/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SplitSave } from "./SplitSave";

export const SplitSaveDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="split-save"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <SplitSave
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
