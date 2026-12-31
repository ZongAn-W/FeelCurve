import { componentPrompt } from "../shared/component-prompt";
import { shortcutRecorderSpec, instructions } from "./spec";

export const buildShortcutRecorderPrompt = componentPrompt(shortcutRecorderSpec, instructions);
