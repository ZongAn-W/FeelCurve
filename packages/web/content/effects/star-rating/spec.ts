import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: starRatingSpec, instructions } = interactiveSpec({
  slug: "star-rating",
  component: "StarRating",
  category: "layout",
  input: "button",
  name: { zh: "星级评分", en: "Star Rating" },
  tagline: {
    zh: "划过星星预览分数，点按后星星逐颗亮起",
    en: "Hover to preview a rating and press to light up the stars in order",
  },
  description: {
    zh: "适用于服务评分和课程评价。按星星序号乘以 stagger 延迟填色和缩放。",
    en: "Use this for service reviews and course ratings. Delay fill and scale by the star index times stagger.",
  },
  tags: ["reaction", "rating", "stars"],
  params: [
    slider("stagger", "错落间隔", "Star delay", "ms", 0, 100, 10, defaults.stagger),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按星星序号乘以 stagger 延迟填色和缩放。",
    en: "Delay fill and scale by the star index times stagger.",
  },
  boundary: {
    zh: "移出时恢复已确认分数，五颗星都能用键盘选择。",
    en: "Restore the committed rating on exit and allow all five choices by keyboard.",
  },
});
