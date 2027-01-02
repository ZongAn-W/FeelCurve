import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: ganttScheduleSpec, instructions } = interactiveSpec({
  slug: "gantt-schedule",
  component: "GanttSchedule",
  category: "layout",
  input: "drag",
  name: { zh: "甘特排期图", en: "Gantt Schedule" },
  tagline: {
    zh: "拖动任务条或点左右箭头改期，原位置留下淡影",
    en: "Drag a task or use the arrows to shift dates and compare its previous slot",
  },
  description: {
    zh: "在五天的项目排期里平移任务条，日期跟着改变。原位置留下淡影，方便对照改期前后的差别。",
    en: "Move a task along a five-day schedule. A faint copy marks its previous dates without changing the task length.",
  },
  tags: ["data", "chart", "schedule"],
  params: [
    slider("radius", "圆角半径", "Corner radius", "px", 2, 14, 2, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("lift", "选中抬升", "Selected lift", "px", 0, 6, 1, defaults.lift),
    slider("trail", "原排期留影", "Previous slot opacity", "%", 0, 60, 5, defaults.trail),
  ],
  geometry: {
    zh: "五天等宽，三项任务初始为 1–2、2–4、4–5 日。按整天拖动或用方向键平移，保持工期，取消拖动恢复原位。radius 控制圆角，lift 控制抬升，trail 控制上次位置的透明度。加大日期操作键，保留网格和拖动位置。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Start tasks on days 1–2, 2–4, and 4–5 of five equal columns. Drag or use arrows to shift by whole days. Preserve length and roll back canceled drags. Set rounding with radius, lift the selection by lift, and use trail for the old slot’s opacity. Enlarge date controls and keep the grid and drag position visible. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "初始第 2 项占第 2–4 天，右移一天后占第 3–5 天，宽度保持 60%。",
    en: "The second task moves from days 2–4 to 3–5 and stays 60% wide.",
  },
});
