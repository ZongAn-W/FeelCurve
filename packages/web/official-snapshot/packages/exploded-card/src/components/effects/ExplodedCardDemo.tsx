"use client";
import { defaults } from "../../content/effects/exploded-card/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ExplodedCard } from "./ExplodedCard";
export const ExplodedCardDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="exploded-card"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ExplodedCard
      zh={locale === "zh"}
      gap={readNumber(params, "gap", defaults.gap)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
