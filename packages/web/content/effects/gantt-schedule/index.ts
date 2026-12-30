import { GanttScheduleDemo } from "@/components/effects/GanttScheduleDemo";
import type { EffectModule } from "../types";
import { buildGanttSchedulePrompt } from "./prompt";
import { ganttScheduleSpec } from "./spec";

export const ganttSchedule: EffectModule = {
  spec: ganttScheduleSpec,
  buildPrompt: buildGanttSchedulePrompt,
  Demo: GanttScheduleDemo,
};
