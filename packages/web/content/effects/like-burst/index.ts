import { LikeBurstDemo } from "@/components/effects/LikeBurstDemo";
import type { EffectModule } from "../types";
import { buildLikeBurstPrompt } from "./prompt";
import { likeBurstSpec } from "./spec";

export const likeBurst: EffectModule = {
  spec: likeBurstSpec,
  buildPrompt: buildLikeBurstPrompt,
  Demo: LikeBurstDemo,
};
