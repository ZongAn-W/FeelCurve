"use client";
import { defaults } from "../../content/effects/bookmark-toggle/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { BookmarkToggle } from "./BookmarkToggle";
export const BookmarkToggleDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="bookmark-toggle"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <BookmarkToggle
      compact={compact}
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
