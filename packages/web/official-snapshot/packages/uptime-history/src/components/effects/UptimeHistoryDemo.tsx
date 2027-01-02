"use client";

import { defaults } from "../../content/effects/uptime-history/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { UptimeHistory } from "./UptimeHistory";

export const UptimeHistoryDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="uptime-history"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <UptimeHistory
      zh={locale === "zh"}
      height={readNumber(params, "height", defaults.height)}
      duration={readNumber(params, "duration", defaults.duration)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      threshold={readNumber(params, "threshold", defaults.threshold)}
    />
  </div>
);
