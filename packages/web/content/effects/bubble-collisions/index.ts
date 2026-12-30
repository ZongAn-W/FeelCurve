import { BubbleCollisionsDemo } from "@/components/effects/BubbleCollisionsDemo";
import type { EffectModule } from "../types";
import { buildBubbleCollisionsPrompt } from "./prompt";
import { bubbleCollisionsSpec } from "./spec";

export const bubbleCollisions: EffectModule = {
  spec: bubbleCollisionsSpec,
  buildPrompt: buildBubbleCollisionsPrompt,
  Demo: BubbleCollisionsDemo,
};
