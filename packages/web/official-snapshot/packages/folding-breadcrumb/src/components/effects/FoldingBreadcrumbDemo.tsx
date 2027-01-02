"use client";

import { defaults } from "../../content/effects/folding-breadcrumb/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FoldingBreadcrumb } from "./FoldingBreadcrumb";

export const FoldingBreadcrumbDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="folding-breadcrumb"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <FoldingBreadcrumb
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
