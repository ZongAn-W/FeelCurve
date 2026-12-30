import { LiquidTextMorphDemo } from "@/components/effects/LiquidTextMorphDemo";
import type { EffectModule } from "../types";
import { buildLiquidTextMorphPrompt } from "./prompt";
import { liquidTextMorphSpec } from "./spec";

export const liquidTextMorph: EffectModule = {
  spec: liquidTextMorphSpec,
  buildPrompt: buildLiquidTextMorphPrompt,
  Demo: LiquidTextMorphDemo,
};
