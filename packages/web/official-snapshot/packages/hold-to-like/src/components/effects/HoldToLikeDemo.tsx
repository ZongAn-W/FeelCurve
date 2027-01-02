"use client";

import { defaults } from "../../content/effects/hold-to-like/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HoldToLike } from "./HoldToLike";

export const HoldToLikeDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="hold-to-like"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <HoldToLike
      zh={locale === "zh"}
      interval={readNumber(params, "interval", defaults.interval)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
