"use client";

import { defaults } from "../../content/effects/page-jump/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PageJump } from "./PageJump";

export const PageJumpDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="page-jump"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <PageJump
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      duration={readNumber(params, "duration", defaults.duration)}
      travel={readNumber(params, "travel", defaults.travel)}
      tilt={readNumber(params, "tilt", defaults.tilt)}
    />
  </div>
);
