import { componentPrompt } from "../shared/component-prompt";
import { typePressureSpec, instructions } from "./spec";

export const buildTypePressurePrompt = componentPrompt(typePressureSpec, instructions);
