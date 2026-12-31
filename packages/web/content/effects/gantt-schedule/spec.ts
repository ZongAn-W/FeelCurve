import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: ganttScheduleSpec, instructions } = interactiveSpec({
  slug: "gantt-schedule",
  component: "GanttSchedule",
  category: "layout",
  input: "button",
  name: { zh: "甘特排期图", en: "Gantt Schedule" },
  tagline: {
    zh: "选择任务条，条形展开并显示起止日期",
    en: "Pick a task bar to emphasize it and read its dates",
  },
  description: {
    zh: "适用于项目排期和工期核对。把五天等分为五列，宽度按含首尾的天数计算。",
    en: "Use this for project schedules and duration checks. Use five equal columns and include both endpoints in the width.",
  },
  tags: ["data", "chart", "schedule"],
  params: [
    slider("radius", "圆角半径", "Corner radius", "px", 2, 14, 2, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "把五天等分为五列，宽度按含首尾的天数计算。",
    en: "Use five equal columns and include both endpoints in the width.",
  },
  boundary: {
    zh: "第 2 项从第 2 天排到第 4 天，占 60%。",
    en: "The second task spans days 2 through 4 and fills 60%.",
  },
});
