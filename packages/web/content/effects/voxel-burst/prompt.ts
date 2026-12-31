import { componentPrompt } from "../shared/component-prompt";
import { voxelBurstSpec, instructions } from "./spec";

export const buildVoxelBurstPrompt = componentPrompt(voxelBurstSpec, instructions);
