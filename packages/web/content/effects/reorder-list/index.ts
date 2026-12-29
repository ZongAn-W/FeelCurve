import { ReorderListDemo } from "@/components/effects/ReorderListDemo";
import type { EffectModule } from "../types";
import { buildReorderListPrompt } from "./prompt";
import { reorderListSpec } from "./spec";

export const reorderList: EffectModule = {
  spec: reorderListSpec,
  buildPrompt: buildReorderListPrompt,
  Demo: ReorderListDemo,
};
