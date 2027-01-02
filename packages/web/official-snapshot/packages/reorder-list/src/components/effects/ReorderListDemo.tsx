"use client";

import { defaults } from "../../content/effects/reorder-list/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ReorderList } from "./ReorderList";

export const ReorderListDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="reorder-list"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ReorderList
      zh={locale === "zh"}
      itemCount={readNumber(params, "itemCount", defaults.itemCount)}
      gap={readNumber(params, "gap", defaults.gap)}
      returnMs={readNumber(params, "returnMs", defaults.returnMs)}
      compact={compact}
    />
  </div>
);
