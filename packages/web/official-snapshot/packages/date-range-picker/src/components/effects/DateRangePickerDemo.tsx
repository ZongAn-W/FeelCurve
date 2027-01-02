"use client";

import { defaults } from "../../content/effects/date-range-picker/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { DateRangePicker } from "./DateRangePicker";

export const DateRangePickerDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="date-range-picker"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <DateRangePicker
      compact={compact}
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
