import { ViewFlipDemo } from "@/components/effects/ViewFlipDemo";
import type { EffectModule } from "../types";
import { buildViewFlipPrompt } from "./prompt";
import { viewFlipSpec } from "./spec";

export const viewFlip: EffectModule = {
  spec: viewFlipSpec,
  buildPrompt: buildViewFlipPrompt,
  Demo: ViewFlipDemo,
};
