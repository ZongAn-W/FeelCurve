import { componentPrompt } from "../shared/component-prompt";
import { statusBadgesSpec, instructions } from "./spec";

export const buildStatusBadgesPrompt = componentPrompt(statusBadgesSpec, instructions);
