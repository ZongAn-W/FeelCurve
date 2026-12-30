import { componentPrompt } from "../shared/component-prompt";
import { floatingBokehSpec, instructions } from "./spec";

export const buildFloatingBokehPrompt = componentPrompt(floatingBokehSpec, instructions);
