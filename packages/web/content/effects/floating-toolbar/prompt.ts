import { componentPrompt } from "../shared/component-prompt";
import { floatingToolbarSpec, instructions } from "./spec";

export const buildFloatingToolbarPrompt = componentPrompt(floatingToolbarSpec, instructions);
