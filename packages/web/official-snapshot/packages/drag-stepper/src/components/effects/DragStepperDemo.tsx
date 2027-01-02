"use client";

import { useState } from "react";
import { STEPPER } from "../../content/effects/drag-stepper/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { DragStepper } from "./DragStepper";

const labels = {
  zh: { quantity: "数量", decrease: "减少数量", increase: "增加数量" },
  en: { quantity: "Quantity", decrease: "Decrease quantity", increase: "Increase quantity" },
};

export const DragStepperDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, setValue] = useState(5);
  return (
    <div className={compact ? "w-full max-w-[276px]" : "w-full max-w-[320px]"}>
      <DragStepper
        value={value}
        onChange={setValue}
        labels={labels[locale]}
        distance={readNumber(params, "distance", STEPPER.distance)}
        returnMs={readNumber(params, "returnMs", STEPPER.returnMs)}
        step={readNumber(params, "step", STEPPER.step)}
      />
    </div>
  );
};
