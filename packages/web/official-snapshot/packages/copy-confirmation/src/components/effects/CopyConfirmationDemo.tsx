"use client";

import { defaults } from "../../content/effects/copy-confirmation/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CopyConfirmation } from "./CopyConfirmation";

export const CopyConfirmationDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="copy-confirmation"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <CopyConfirmation
      zh={locale === "zh"}
      holdMs={readNumber(params, "holdMs", defaults.holdMs)}
      morphMs={readNumber(params, "morphMs", defaults.morphMs)}
      iconSize={readNumber(params, "iconSize", defaults.iconSize)}
      compact={compact}
    />
  </div>
);
