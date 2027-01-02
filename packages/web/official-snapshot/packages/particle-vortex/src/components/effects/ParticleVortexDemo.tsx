"use client";
import { defaults } from "../../content/effects/particle-vortex/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ParticleVortex } from "./ParticleVortex";
export const ParticleVortexDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="particle-vortex"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ParticleVortex
      zh={locale === "zh"}
      count={readNumber(params, "count", defaults.count)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
