import { componentPrompt } from "../shared/component-prompt";
import { permissionMatrixSpec, instructions } from "./spec";

export const buildPermissionMatrixPrompt = componentPrompt(permissionMatrixSpec, instructions);
