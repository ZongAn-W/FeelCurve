import { componentPrompt } from "../shared/component-prompt";
import { infiniteMarqueeSpec, instructions } from "./spec";

export const buildInfiniteMarqueePrompt = componentPrompt(infiniteMarqueeSpec, instructions);
