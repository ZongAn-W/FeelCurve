import { componentPrompt } from "../shared/component-prompt";
import { cardFanSpec, instructions } from "./spec";

export const buildCardFanPrompt = componentPrompt(cardFanSpec, instructions);
