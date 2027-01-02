"use client";

import { defaults } from "../../content/effects/animated-tag-input/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { AnimatedTagInput } from "./AnimatedTagInput";

export const AnimatedTagInputDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="animated-tag-input"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <AnimatedTagInput
      zh={locale === "zh"}
      maxTags={readNumber(params, "maxTags", defaults.maxTags)}
        enterMs={readNumber(params, "enterMs", defaults.enterMs)}
        gap={readNumber(params, "gap", defaults.gap)}
    />
  </div>
);
