"use client";
import { defaults } from "../../content/effects/skeleton-to-content/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SkeletonToContent } from "./SkeletonToContent";
export const SkeletonToContentDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="skeleton-to-content"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <SkeletonToContent
      zh={locale === "zh"}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
