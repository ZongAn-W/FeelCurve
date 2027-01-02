"use client";

import { defaults } from "../../content/effects/transfer-list/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TransferList } from "./TransferList";

export const TransferListDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="transfer-list"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <TransferList
      zh={locale === "zh"}
      gap={readNumber(params, "gap", defaults.gap)}
      duration={readNumber(params, "duration", defaults.duration)}
      arc={readNumber(params, "arc", defaults.arc)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      tilt={readNumber(params, "tilt", defaults.tilt)}
    />
  </div>
);
