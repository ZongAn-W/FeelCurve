import { componentPrompt } from "../shared/component-prompt";
import { storageQuotaSpec, instructions } from "./spec";

export const buildStorageQuotaPrompt = componentPrompt(storageQuotaSpec, instructions);
