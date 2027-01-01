import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: sunriseClockSpec, instructions } = interactiveSpec({
  slug: "sunrise-clock",
  component: "SunriseClock",
  category: "pointer",
  input: "drag",
  name: { zh: "日出时钟", en: "Sunrise Clock" },
  tagline: {
    zh: "向上拖动升起太阳，让时钟走到正午",
    en: "Drag upward to raise the sun and advance to noon",
  },
  description: {
    zh: "适用于日照预览和清晨闹钟。把向上位移映射到 6 至 12 时，同时降低天空暗度。",
    en: "Use this for sunlight previews and morning alarms. Map upward travel to hours 6 through 12 and brighten the sky.",
  },
  tags: ["button", "sky", "time"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "从 07:00 开始，每向上移动 travel 像素前进一小时，范围 06:00 至 12:00。太阳沿弧线连续移动，云层、天色和水面倒影同步变化。松手吸附到最近整点，取消时恢复原时间。",
    en: "Start at 07:00. Advance an hour per travel pixels upward and clamp to 06:00–12:00. Move the sun along an arc and sync the clouds, sky, and reflection. Snap to the nearest hour on release and restore the previous time on cancellation.",
  },
  boundary: {
    zh: "到达 12 点后继续向上不再增加。",
    en: "Dragging higher after noon keeps the time at 12.",
  },
});
