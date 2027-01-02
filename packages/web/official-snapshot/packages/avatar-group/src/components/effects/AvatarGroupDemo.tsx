"use client";

import { defaults } from "../../content/effects/avatar-group/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { AvatarGroup } from "./AvatarGroup";

export const AvatarGroupDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="avatar-group"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <AvatarGroup
      zh={locale === "zh"}
      overlap={readNumber(params, "overlap", defaults.overlap)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
