"use client";
import { defaults } from "../../content/effects/icon-morph/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { IconMorph } from "./IconMorph";
export const IconMorphDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="icon-morph"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <IconMorph
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
