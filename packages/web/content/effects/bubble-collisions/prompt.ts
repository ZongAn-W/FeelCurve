import { componentPrompt } from "../shared/component-prompt";
import { bubbleCollisionsSpec, instructions } from "./spec";

export const buildBubbleCollisionsPrompt = componentPrompt(bubbleCollisionsSpec, instructions);
