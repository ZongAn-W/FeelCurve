"use client";

import { defaults } from "../../content/effects/edge-dock/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { EdgeDock } from "./EdgeDock";

export const EdgeDockDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="edge-dock"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <EdgeDock
      zh={locale === "zh"}
      inset={readNumber(params, "inset", defaults.inset)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
