"use client";

import { useState } from "react";
import { rangeSliderDefaults } from "../../content/effects/range-slider/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RangeSlider, type PriceRange } from "./RangeSlider";

export const RangeSliderDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, setValue] = useState<PriceRange>([300, 900]);
  return (
    <div className="w-full" style={{ maxWidth: compact ? 276 : 340 }}>
      <RangeSlider
        value={value}
        onChange={setValue}
        labels={locale === "zh" ? ["最低价", "最高价"] : ["Min price", "Max price"]}
        currency={locale === "zh" ? "¥" : "$"}
        minGap={readNumber(params, "minGap", rangeSliderDefaults.minGap)}
        step={readNumber(params, "step", rangeSliderDefaults.step)}
      />
    </div>
  );
};
