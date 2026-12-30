import { componentPrompt } from "../shared/component-prompt";
import { passwordVisibilitySpec, instructions } from "./spec";

export const buildPasswordVisibilityPrompt = componentPrompt(passwordVisibilitySpec, instructions);
