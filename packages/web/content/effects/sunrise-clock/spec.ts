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
    zh: "把向上位移映射到 6 至 12 时，同时降低天空暗度。",
    en: "Map upward travel to hours 6 through 12 and brighten the sky.",
  },
  boundary: {
    zh: "到达 12 点后继续向上不再增加。",
    en: "Dragging higher after noon keeps the time at 12.",
  },
});
