import { SharedElementTransitionDemo } from "@/components/effects/SharedElementTransitionDemo";
import type { EffectModule } from "../types";
import { buildSharedElementTransitionPrompt } from "./prompt";
import { sharedElementTransitionSpec } from "./spec";

export const sharedElementTransition: EffectModule = {
  spec: sharedElementTransitionSpec,
  buildPrompt: buildSharedElementTransitionPrompt,
  Demo: SharedElementTransitionDemo,
};
