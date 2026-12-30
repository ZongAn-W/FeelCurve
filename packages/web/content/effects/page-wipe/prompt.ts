import { componentPrompt } from "../shared/component-prompt";
import { pageWipeSpec, instructions } from "./spec";

export const buildPageWipePrompt = componentPrompt(pageWipeSpec, instructions);
