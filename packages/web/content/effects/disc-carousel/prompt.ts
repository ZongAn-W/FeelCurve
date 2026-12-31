import { componentPrompt } from "../shared/component-prompt";
import { discCarouselSpec, instructions } from "./spec";

export const buildDiscCarouselPrompt = componentPrompt(discCarouselSpec, instructions);
