"use client";
import { defaults } from "@/content/effects/jelly-block/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { JellyBlock } from "./JellyBlock";
export const JellyBlockDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="jelly-block"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <JellyBlock
      zh={locale === "zh"}
      squash={readNumber(params, "squash", defaults.squash)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
