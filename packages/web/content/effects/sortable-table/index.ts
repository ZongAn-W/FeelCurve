import { SortableTableDemo } from "@/components/effects/SortableTableDemo";
import type { EffectModule } from "../types";
import { buildSortableTablePrompt } from "./prompt";
import { sortableTableSpec } from "./spec";

export const sortableTable: EffectModule = {
  spec: sortableTableSpec,
  buildPrompt: buildSortableTablePrompt,
  Demo: SortableTableDemo,
};
