"use client";

import { useState } from "react";
import { magneticKnobDefaults } from "../../content/effects/magnetic-knob/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MagneticKnob } from "./MagneticKnob";

export const MagneticKnobDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, setValue] = useState(6);
  return (
    <div className="w-full" style={{ maxWidth: compact ? 160 : 258 }}>
      <MagneticKnob
        value={value}
        onChange={setValue}
        label={locale === "zh" ? "增益" : "Gain"}
        arc={readNumber(params, "arc", magneticKnobDefaults.arc)}
        snapMs={readNumber(params, "snapMs", magneticKnobDefaults.snapMs)}
      />
    </div>
  );
};
