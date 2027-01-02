"use client";

import { defaults } from "../../content/effects/status-badges/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { StatusBadges } from "./StatusBadges";

export const StatusBadgesDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="status-badges"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <StatusBadges
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      duration={readNumber(params, "duration", defaults.duration)}
      lift={readNumber(params, "lift", defaults.lift)}
      spread={readNumber(params, "spread", defaults.spread)}
    />
  </div>
);
