import { componentPrompt } from "../shared/component-prompt";
import { scenePresetsSpec, instructions } from "./spec";

export const buildScenePresetsPrompt = componentPrompt(scenePresetsSpec, instructions);
