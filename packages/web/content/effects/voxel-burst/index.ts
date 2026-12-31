import { VoxelBurstDemo } from "@/components/effects/VoxelBurstDemo";
import type { EffectModule } from "../types";
import { buildVoxelBurstPrompt } from "./prompt";
import { voxelBurstSpec } from "./spec";

export const voxelBurst: EffectModule = {
  spec: voxelBurstSpec,
  buildPrompt: buildVoxelBurstPrompt,
  Demo: VoxelBurstDemo,
};
