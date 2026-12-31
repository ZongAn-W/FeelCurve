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
    zh: "滑过星星预览半星分数，松手确认时选中的星星弹起",
    en: "Slide across the stars in half steps and release to make the chosen star pop",
  },
  description: {
    zh: "支持半星和整星评分。滑动时预览分数，确认后星星弹起，光点向外散开。",
    en: "Preview a rating in half-star steps. Release to confirm with a quick bounce and a burst of sparks.",
  },
  tags: ["reaction", "rating", "stars"],
  params: [
    slider("stagger", "错落间隔", "Star delay", "ms", 0, 100, 10, defaults.stagger),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "五颗 SVG 星星按左右半区取值，预览和已评分分别显示。按序号从 0 开始乘以 stagger 错开填色，滑动时直接跟手。松手仅确认一次，选中星先下压再弹起，八道光点向外消散。",
    en: "Split each of five SVG stars into two hit regions. Label previews and committed values separately. Stagger fills by the zero-based index times stagger, but track drags immediately. Commit once on release. Compress and lift the chosen star with eight fading rays.",
  },
  boundary: {
    zh: "移出预览或按 Escape 取消拖动时恢复已确认分数。空格选整星，左右键调整半星。",
    en: "Restore the saved score on hover exit or drag cancellation with Escape. Space selects a whole star and the arrow keys adjust by half a star.",
  },
});
