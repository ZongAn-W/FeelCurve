"use client";
import { defaults } from "../../content/effects/spring-rope/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SpringRope } from "./SpringRope";
export const SpringRopeDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="spring-rope"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <SpringRope
      zh={locale === "zh"}
      stretch={readNumber(params, "stretch", defaults.stretch)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
