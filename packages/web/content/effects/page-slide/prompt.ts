import { componentPrompt } from "../shared/component-prompt";
import { pageSlideSpec, instructions } from "./spec";

export const buildPageSlidePrompt = componentPrompt(pageSlideSpec, instructions);
