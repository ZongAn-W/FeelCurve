import { componentPrompt } from "../shared/component-prompt";
import { muteMemorySpec, instructions } from "./spec";

export const buildMuteMemoryPrompt = componentPrompt(muteMemorySpec, instructions);
