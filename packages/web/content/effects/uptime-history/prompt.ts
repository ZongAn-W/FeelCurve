import { componentPrompt } from "../shared/component-prompt";
import { uptimeHistorySpec, instructions } from "./spec";

export const buildUptimeHistoryPrompt = componentPrompt(uptimeHistorySpec, instructions);
