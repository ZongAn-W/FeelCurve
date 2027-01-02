"use client";
import { defaults } from "../../content/effects/text-repulsion/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TextRepulsion } from "./TextRepulsion";
export const TextRepulsionDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="text-repulsion"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <TextRepulsion
      zh={locale === "zh"}
      push={readNumber(params, "push", defaults.push)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
