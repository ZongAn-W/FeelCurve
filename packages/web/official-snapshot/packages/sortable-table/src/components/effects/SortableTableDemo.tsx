"use client";

import { defaults } from "../../content/effects/sortable-table/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SortableTable } from "./SortableTable";

export const SortableTableDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="sortable-table"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <SortableTable
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
