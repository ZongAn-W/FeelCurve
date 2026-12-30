import { componentPrompt } from "../shared/component-prompt";
import { floatingDragCardSpec, instructions } from "./spec";

export const buildFloatingDragCardPrompt = componentPrompt(floatingDragCardSpec, instructions);
