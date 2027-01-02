"use client";
import { defaults } from "../../content/effects/scroll-focus/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollFocus } from "./ScrollFocus";
export const ScrollFocusDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-focus"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 400 }}
  >
    <ScrollFocus
      zh={locale === "zh"}
      compact={compact}
      blur={readNumber(params, "blur", defaults.blur)}
      distance={readNumber(params, "distance", defaults.distance)}
    />
  </div>
);
