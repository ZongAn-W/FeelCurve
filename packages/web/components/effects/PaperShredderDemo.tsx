"use client";

import { defaults } from "@/content/effects/paper-shredder/constants";
import { readNumber, type EffectModule } from "@/content/effects/types";
import { PaperShredder } from "./PaperShredder";

export const PaperShredderDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="paper-shredder"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <PaperShredder
      zh={locale === "zh"}
      strips={readNumber(params, "strips", defaults.strips)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
