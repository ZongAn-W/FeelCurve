import { componentPrompt } from "../shared/component-prompt";
import { decibelMeterSpec, instructions } from "./spec";

export const buildDecibelMeterPrompt = componentPrompt(decibelMeterSpec, instructions);
