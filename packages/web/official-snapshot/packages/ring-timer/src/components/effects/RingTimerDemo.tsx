"use client";

import { defaults } from "../../content/effects/ring-timer/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RingTimer } from "./RingTimer";

export const RingTimerDemo: EffectModule["Demo"] = ({ params, locale, compact, preview }) => {
  return (
    <div
      data-demo="ring-timer"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <RingTimer
        zh={locale === "zh"}
        step={readNumber(params, "step", defaults.step)}
        duration={readNumber(params, "duration", defaults.duration)}
        visible={preview?.visible ?? true}
      />
    </div>
  );
};
