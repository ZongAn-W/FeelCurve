"use client";
import { defaults } from "../../content/effects/collapsing-header/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CollapsingHeader } from "./CollapsingHeader";
export const CollapsingHeaderDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="collapsing-header"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 400 }}
  >
    <CollapsingHeader
      zh={locale === "zh"}
      compact={compact}
      size={readNumber(params, "size", defaults.size)}
      distance={readNumber(params, "distance", defaults.distance)}
    />
  </div>
);
