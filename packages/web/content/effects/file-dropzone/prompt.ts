import { componentPrompt } from "../shared/component-prompt";
import { fileDropzoneSpec, instructions } from "./spec";

export const buildFileDropzonePrompt = componentPrompt(fileDropzoneSpec, instructions);
