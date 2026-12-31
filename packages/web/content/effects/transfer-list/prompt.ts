import { componentPrompt } from "../shared/component-prompt";
import { transferListSpec, instructions } from "./spec";

export const buildTransferListPrompt = componentPrompt(transferListSpec, instructions);
