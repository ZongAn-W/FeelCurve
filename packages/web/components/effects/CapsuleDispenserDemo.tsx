"use client";

import { defaults } from "@/content/effects/capsule-dispenser/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { CapsuleDispenser } from "./CapsuleDispenser";

export const CapsuleDispenserDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="capsule-dispenser"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <CapsuleDispenser
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
