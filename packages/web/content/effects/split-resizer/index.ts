import { SplitResizerDemo } from "@/components/effects/SplitResizerDemo";
import type { EffectModule } from "../types";
import { buildSplitResizerPrompt } from "./prompt";
import { splitResizerSpec } from "./spec";

export const splitResizer: EffectModule = {
  spec: splitResizerSpec,
  buildPrompt: buildSplitResizerPrompt,
  Demo: SplitResizerDemo,
};
