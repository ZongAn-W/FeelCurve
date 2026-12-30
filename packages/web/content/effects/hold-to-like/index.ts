import { HoldToLikeDemo } from "@/components/effects/HoldToLikeDemo";
import type { EffectModule } from "../types";
import { buildHoldToLikePrompt } from "./prompt";
import { holdToLikeSpec } from "./spec";

export const holdToLike: EffectModule = {
  spec: holdToLikeSpec,
  buildPrompt: buildHoldToLikePrompt,
  Demo: HoldToLikeDemo,
};
