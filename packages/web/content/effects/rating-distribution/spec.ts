import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: ratingDistributionSpec, instructions } = interactiveSpec({
  slug: "rating-distribution",
  component: "RatingDistribution",
  category: "layout",
  input: "button",
  name: { zh: "星级分布", en: "Rating Distribution" },
  tagline: {
    zh: "点一档星级突出对应条形，再点恢复总览",
    en: "Select a rating to emphasize its bar and tap again for totals",
  },
  description: {
    zh: "适用于商品评价和问卷统计。将每档计数除以总数，其他档位降低透明度。",
    en: "Use this for product reviews and survey summaries. Divide each count by the total and dim the other rows.",
  },
  tags: ["data", "chart", "ratings"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "将每档计数除以总数，其他档位降低透明度。",
    en: "Divide each count by the total and dim the other rows.",
  },
  boundary: {
    zh: "5 星显示 10 条，占 50%，取消后共 20 条。",
    en: "Five stars show 10 of 20 reviews or 50%, then deselection restores 20.",
  },
});
