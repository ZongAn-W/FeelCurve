import { componentPrompt } from "../shared/component-prompt";
import { bulkActionBarSpec, instructions } from "./spec";

export const buildBulkActionBarPrompt = componentPrompt(bulkActionBarSpec, instructions);
