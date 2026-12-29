"use client";

import { defaults } from "@/content/effects/cursor-trail/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { CursorTrail } from "./CursorTrail";

export const CursorTrailDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="cursor-trail"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <CursorTrail
      zh={locale === "zh"}
      count={readNumber(params, "count", defaults.count)}
        size={readNumber(params, "size", defaults.size)}
        life={readNumber(params, "life", defaults.life)}
    />
  </div>
);
