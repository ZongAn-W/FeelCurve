import { componentPrompt } from "../shared/component-prompt";
import { balloonComboSpec, instructions } from "./spec";

export const buildBalloonComboPrompt = componentPrompt(balloonComboSpec, instructions);
