"use client";
import { defaults } from "../../content/effects/infinite-marquee/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { InfiniteMarquee } from "./InfiniteMarquee";
export const InfiniteMarqueeDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="infinite-marquee"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <InfiniteMarquee
      zh={locale === "zh"}
      gap={readNumber(params, "gap", defaults.gap)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
