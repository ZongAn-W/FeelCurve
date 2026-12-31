import { componentPrompt } from "../shared/component-prompt";
import { ganttScheduleSpec, instructions } from "./spec";

export const buildGanttSchedulePrompt = componentPrompt(ganttScheduleSpec, instructions);
