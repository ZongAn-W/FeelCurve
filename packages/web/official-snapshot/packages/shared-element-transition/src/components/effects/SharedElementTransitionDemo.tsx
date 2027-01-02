"use client";
import { defaults } from "../../content/effects/shared-element-transition/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SharedElementTransition } from "./SharedElementTransition";
export const SharedElementTransitionDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="shared-element-transition"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 360 }}
  >
    <SharedElementTransition
      compact={compact}
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
