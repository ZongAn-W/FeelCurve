"use client";

import { defaults } from "../../content/effects/revision-diff/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RevisionDiff } from "./RevisionDiff";

export const RevisionDiffDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="revision-diff"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <RevisionDiff
      zh={locale === "zh"}
      gap={readNumber(params, "gap", defaults.gap)}
      duration={readNumber(params, "duration", defaults.duration)}
      shift={readNumber(params, "shift", defaults.shift)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
    />
  </div>
);
