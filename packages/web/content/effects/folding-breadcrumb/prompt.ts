import { componentPrompt } from "../shared/component-prompt";
import { foldingBreadcrumbSpec, instructions } from "./spec";

export const buildFoldingBreadcrumbPrompt = componentPrompt(foldingBreadcrumbSpec, instructions);
