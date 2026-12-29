import { AnimatedPlanCardsDemo } from "@/components/effects/AnimatedPlanCardsDemo";
import type { EffectModule } from "../types";
import { buildAnimatedPlanCardsPrompt } from "./prompt";
import { animatedPlanCardsSpec } from "./spec";

export const animatedPlanCards: EffectModule = {
  spec: animatedPlanCardsSpec,
  buildPrompt: buildAnimatedPlanCardsPrompt,
  Demo: AnimatedPlanCardsDemo,
};
