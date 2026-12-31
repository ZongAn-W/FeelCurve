"use client";

import { defaults } from "@/content/effects/extend-create/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { ExtendCreate } from "./ExtendCreate";

export const ExtendCreateDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="extend-create"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ExtendCreate
      zh={locale === "zh"}
      width={readNumber(params, "width", defaults.width)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
