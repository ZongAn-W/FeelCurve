"use client";

import { defaults } from "../../content/effects/month-picker/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MonthPicker } from "./MonthPicker";

export const MonthPickerDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="month-picker"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <MonthPicker
        zh={locale === "zh"}
        travel={readNumber(params, "travel", defaults.travel)}
        duration={readNumber(params, "duration", defaults.duration)}
        initialDate="2024-02-29"
      />
    </div>
  );
};
