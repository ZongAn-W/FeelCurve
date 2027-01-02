"use client";

import { defaults } from "../../content/effects/empty-library/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { EmptyLibrary } from "./EmptyLibrary";

export const EmptyLibraryDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="empty-library"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <EmptyLibrary
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
      angle={readNumber(params, "angle", defaults.angle)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      fold={readNumber(params, "fold", defaults.fold)}
    />
  </div>
);
