import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: timeAdjusterSpec, instructions } = interactiveSpec({
  slug: "time-adjuster",
  component: "TimeAdjuster",
  category: "text",
  input: "button",
  name: { zh: "时分微调器", en: "Time Adjuster" },
  tagline: {
    zh: "点按箭头，时分数字分别滚动",
    en: "Tap an arrow to roll hours or minutes independently",
  },
  description: {
    zh: "适用于闹钟设置和预约时段。小时按 24 循环，分钟以 5 为步长按 60 循环。",
    en: "Use this for alarm settings and booking times. Wrap hours at 24 and minutes at 60 in steps of five.",
  },
  tags: ["text", "clock", "minutes"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "小时按 24 循环，分钟以 5 为步长按 60 循环。",
    en: "Wrap hours at 24 and minutes at 60 in steps of five.",
  },
  boundary: {
    zh: "分钟从 55 加到 00 时小时不变。",
    en: "Moving from 55 to 00 leaves the hour unchanged.",
  },
});
