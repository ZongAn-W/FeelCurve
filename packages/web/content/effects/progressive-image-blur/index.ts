import { ProgressiveImageBlurDemo } from "@/components/effects/ProgressiveImageBlurDemo";
import type { EffectModule } from "../types";
import { buildProgressiveImageBlurPrompt } from "./prompt";
import { progressiveImageBlurSpec } from "./spec";

export const progressiveImageBlur: EffectModule = {
  spec: progressiveImageBlurSpec,
  buildPrompt: buildProgressiveImageBlurPrompt,
  Demo: ProgressiveImageBlurDemo,
};
