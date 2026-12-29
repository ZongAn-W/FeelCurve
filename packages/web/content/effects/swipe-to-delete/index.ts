import { SwipeToDeleteDemo } from "@/components/effects/SwipeToDeleteDemo";
import type { EffectModule } from "../types";
import { buildSwipeToDeletePrompt } from "./prompt";
import { swipeToDeleteSpec } from "./spec";

export const swipeToDelete: EffectModule = {
  spec: swipeToDeleteSpec,
  buildPrompt: buildSwipeToDeletePrompt,
  Demo: SwipeToDeleteDemo,
};
