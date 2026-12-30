import { componentPrompt } from "../shared/component-prompt";
import { dateRangePickerSpec, instructions } from "./spec";

export const buildDateRangePickerPrompt = componentPrompt(dateRangePickerSpec, instructions);
