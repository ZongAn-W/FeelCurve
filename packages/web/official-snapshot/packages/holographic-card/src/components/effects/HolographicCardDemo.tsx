"use client";

import { defaults } from "../../content/effects/holographic-card/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HolographicCard } from "./HolographicCard";

export const HolographicCardDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="holographic-card"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <HolographicCard
        zh={locale === "zh"}
        shine={readNumber(params, "shine", defaults.shine)}
        duration={readNumber(params, "duration", defaults.duration)}
        title={locale === "zh" ? "展览通行证" : "Gallery Pass"}
      />
    </div>
  );
};
