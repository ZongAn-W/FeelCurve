import { SwipeStackDemo } from "@/components/effects/SwipeStackDemo";
import type { EffectModule } from "../types";
import { buildSwipeStackPrompt } from "./prompt";
import { swipeStackSpec } from "./spec";

export const swipeStack: EffectModule = {
  spec: swipeStackSpec,
  buildPrompt: buildSwipeStackPrompt,
  Demo: SwipeStackDemo,
};
