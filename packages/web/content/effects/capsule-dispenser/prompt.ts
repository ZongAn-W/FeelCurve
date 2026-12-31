import { componentPrompt } from "../shared/component-prompt";
import { capsuleDispenserSpec, instructions } from "./spec";

export const buildCapsuleDispenserPrompt = componentPrompt(capsuleDispenserSpec, instructions);
