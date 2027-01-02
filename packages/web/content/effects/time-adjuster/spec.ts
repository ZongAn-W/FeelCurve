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
    zh: "小时和分钟独立调整。点箭头或上下拖动数字，向上增加，向下减少。",
    en: "Adjust hours and minutes separately. Use the arrows or drag a digit up to increase and down to decrease.",
  },
  tags: ["text", "clock", "minutes"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "小时按 24 循环，分钟每次增减 5，跨过 55 时不进位。上下拖动每 20px 预览一档，松手确认。点箭头时两组数字沿相反方向滚动，行程为 travel 像素。减弱外部阴影，保留翻页中缝、转轴和冒号。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Wrap hours at 24 and minutes in five-minute steps without carrying. Preview one step per 20px of vertical drag and commit on release. Reverse the digit roll for decrement, with travel in pixels. Soften the outer shadow and retain the split flaps, pivots, and colon. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "分钟从 55 加到 00 时小时不变。",
    en: "Moving from 55 to 00 leaves the hour unchanged.",
  },
});
