import { AnimatedTagInputDemo } from "@/components/effects/AnimatedTagInputDemo";
import type { EffectModule } from "../types";
import { buildAnimatedTagInputPrompt } from "./prompt";
import { animatedTagInputSpec } from "./spec";

export const animatedTagInput: EffectModule = {
  spec: animatedTagInputSpec,
  buildPrompt: buildAnimatedTagInputPrompt,
  Demo: AnimatedTagInputDemo,
};
