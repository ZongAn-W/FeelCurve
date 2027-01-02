"use client";

import { defaults } from "../../content/effects/mesh-gradient/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MeshGradient } from "./MeshGradient";

export const MeshGradientDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="mesh-gradient"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <MeshGradient
      zh={locale === "zh"}
      speed={readNumber(params, "speed", defaults.speed)}
        scale={readNumber(params, "scale", defaults.scale)}
        blur={readNumber(params, "blur", defaults.blur)}
    />
  </div>
);
