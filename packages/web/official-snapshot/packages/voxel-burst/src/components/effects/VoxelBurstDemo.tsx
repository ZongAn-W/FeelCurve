"use client";

import { defaults } from "../../content/effects/voxel-burst/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { VoxelBurst } from "./VoxelBurst";

export const VoxelBurstDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="voxel-burst" className="w-full" style={{ maxWidth: compact ? 260 : 382 }}>
    <VoxelBurst
      zh={locale === "zh"}
      holdMs={readNumber(params, "holdMs", defaults.holdMs)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
