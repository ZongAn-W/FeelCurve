import { StarfieldWarpDemo } from "@/components/effects/StarfieldWarpDemo";
import type { EffectModule } from "../types";
import { buildStarfieldWarpPrompt } from "./prompt";
import { starfieldWarpSpec } from "./spec";

export const starfieldWarp: EffectModule = {
  spec: starfieldWarpSpec,
  buildPrompt: buildStarfieldWarpPrompt,
  Demo: StarfieldWarpDemo,
};
