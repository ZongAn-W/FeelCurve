"use client";

import { useState } from "react";
import { elasticSliderDefaults } from "../../content/effects/elastic-slider/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ElasticSlider } from "./ElasticSlider";

export const ElasticSliderDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, setValue] = useState(50);
  return (
    <div className="w-full" style={{ maxWidth: compact ? 276 : 340 }}>
      <ElasticSlider
        value={value}
        onChange={setValue}
        label={locale === "zh" ? "音量" : "Volume"}
        stretch={readNumber(params, "stretch", elasticSliderDefaults.stretch)}
        returnMs={readNumber(params, "returnMs", elasticSliderDefaults.returnMs)}
      />
    </div>
  );
};
