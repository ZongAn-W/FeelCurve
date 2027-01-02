"use client";
import { defaults } from "../../content/effects/scroll-story/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollStory } from "./ScrollStory";
export const ScrollStoryDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="scroll-story"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 400 }}
  >
    <ScrollStory
      zh={locale === "zh"}
      compact={compact}
      fade={readNumber(params, "fade", defaults.fade)}
      distance={readNumber(params, "distance", defaults.distance)}
    />
  </div>
);
