"use client";

import { defaults } from "../../content/effects/pull-cord-switch/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PullCordSwitch } from "./PullCordSwitch";

export const PullCordSwitchDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="pull-cord-switch"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 355 }}
    >
      <PullCordSwitch
        compact={compact}
        zh={locale === "zh"}
        threshold={readNumber(params, "threshold", defaults.threshold)}
        duration={readNumber(params, "duration", defaults.duration)}
      />
    </div>
  );
};
