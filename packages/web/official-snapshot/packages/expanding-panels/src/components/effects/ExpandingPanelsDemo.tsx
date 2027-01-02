"use client";

import { defaults } from "../../content/effects/expanding-panels/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ExpandingPanels } from "./ExpandingPanels";

export const ExpandingPanelsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="expanding-panels"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ExpandingPanels
      zh={locale === "zh"}
      panels={readNumber(params, "panels", defaults.panels)}
        expandMs={readNumber(params, "expandMs", defaults.expandMs)}
        inactive={readNumber(params, "inactive", defaults.inactive)}
    />
  </div>
);
