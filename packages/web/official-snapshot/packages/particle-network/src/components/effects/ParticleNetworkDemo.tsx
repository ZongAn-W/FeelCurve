"use client";

import { defaults } from "../../content/effects/particle-network/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ParticleNetwork } from "./ParticleNetwork";

export const ParticleNetworkDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="particle-network"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ParticleNetwork
      zh={locale === "zh"}
      count={readNumber(params, "count", defaults.count)}
        linkDistance={readNumber(params, "linkDistance", defaults.linkDistance)}
        speed={readNumber(params, "speed", defaults.speed)}
    />
  </div>
);
