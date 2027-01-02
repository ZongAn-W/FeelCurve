"use client";
import { defaults } from "../../content/effects/bulk-action-bar/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { BulkActionBar } from "./BulkActionBar";
export const BulkActionBarDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="bulk-action-bar"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <BulkActionBar
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
