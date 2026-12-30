import { componentPrompt } from "../shared/component-prompt";
import { avatarGroupSpec, instructions } from "./spec";

export const buildAvatarGroupPrompt = componentPrompt(avatarGroupSpec, instructions);
