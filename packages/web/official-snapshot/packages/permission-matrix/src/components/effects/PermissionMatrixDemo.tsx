"use client";

import { defaults } from "../../content/effects/permission-matrix/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PermissionMatrix } from "./PermissionMatrix";

export const PermissionMatrixDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="permission-matrix"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <PermissionMatrix
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      duration={readNumber(params, "duration", defaults.duration)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      burst={readNumber(params, "burst", defaults.burst)}
    />
  </div>
);
