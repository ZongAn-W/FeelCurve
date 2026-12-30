import { componentPrompt } from "../shared/component-prompt";
import { cardShuffleSpec, instructions } from "./spec";

export const buildCardShufflePrompt = componentPrompt(cardShuffleSpec, instructions);
