import { SplitFlapBoardDemo } from "@/components/effects/SplitFlapBoardDemo";
import type { EffectModule } from "../types";
import { buildSplitFlapBoardPrompt } from "./prompt";
import { splitFlapBoardSpec } from "./spec";

export const splitFlapBoard: EffectModule = {
  spec: splitFlapBoardSpec,
  buildPrompt: buildSplitFlapBoardPrompt,
  Demo: SplitFlapBoardDemo,
};
