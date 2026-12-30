import { BulkActionBarDemo } from "@/components/effects/BulkActionBarDemo";
import type { EffectModule } from "../types";
import { buildBulkActionBarPrompt } from "./prompt";
import { bulkActionBarSpec } from "./spec";

export const bulkActionBar: EffectModule = {
  spec: bulkActionBarSpec,
  buildPrompt: buildBulkActionBarPrompt,
  Demo: BulkActionBarDemo,
};
