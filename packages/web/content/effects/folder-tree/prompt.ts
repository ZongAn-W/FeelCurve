import { componentPrompt } from "../shared/component-prompt";
import { folderTreeSpec, instructions } from "./spec";

export const buildFolderTreePrompt = componentPrompt(folderTreeSpec, instructions);
