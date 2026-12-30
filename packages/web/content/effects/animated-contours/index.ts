import { AnimatedContoursDemo } from "@/components/effects/AnimatedContoursDemo";
import type { EffectModule } from "../types";
import { buildAnimatedContoursPrompt } from "./prompt";
import { animatedContoursSpec } from "./spec";

export const animatedContours: EffectModule = {
  spec: animatedContoursSpec,
  buildPrompt: buildAnimatedContoursPrompt,
  Demo: AnimatedContoursDemo,
};
