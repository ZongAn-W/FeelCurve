import { SplitSaveDemo } from "@/components/effects/SplitSaveDemo";
import type { EffectModule } from "../types";
import { buildSplitSavePrompt } from "./prompt";
import { splitSaveSpec } from "./spec";

export const splitSave: EffectModule = {
  spec: splitSaveSpec,
  buildPrompt: buildSplitSavePrompt,
  Demo: SplitSaveDemo,
};
