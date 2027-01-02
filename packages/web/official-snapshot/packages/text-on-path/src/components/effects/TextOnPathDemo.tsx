"use client";
import { defaults } from "../../content/effects/text-on-path/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TextOnPath } from "./TextOnPath";
export const TextOnPathDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="text-on-path"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <TextOnPath
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
