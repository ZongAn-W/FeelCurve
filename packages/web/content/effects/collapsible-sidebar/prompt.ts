import { componentPrompt } from "../shared/component-prompt";
import { collapsibleSidebarSpec, instructions } from "./spec";

export const buildCollapsibleSidebarPrompt = componentPrompt(collapsibleSidebarSpec, instructions);
