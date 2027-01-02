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
    zh: "点星级筛选评论预览，再点恢复总览",
    en: "Select a star rating to preview a matching review or tap again to reset",
  },
  description: {
    zh: "五档条形显示 20 条评论的分布。选中一档查看条数、占比和对应短评，再点一次返回总览。",
    en: "Explore 20 reviews by star rating. Pick a bar to see its count, share, and a matching review, then tap again to clear.",
  },
  tags: ["data", "chart", "ratings"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("emphasis", "选中增厚", "Selection boost", "px", 0, 8, 1, defaults.emphasis),
    slider("lift", "评论滑入", "Review travel", "px", 0, 24, 2, defaults.lift),
  ],
  geometry: {
    zh: "五档分别有 10、5、3、1、1 条评论。条宽按实际比例绘制，thickness 调整基础线宽，选中增加 emphasis 像素。从 lift 像素外滑入对应评论，取消后显示总数。加大平均分，用单色分布条标明比例。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Use counts of 10, 5, 3, 1, and 1. Set bar width by share and base weight with thickness. Add emphasis pixels to the selected bar. Slide a matching review in by lift pixels and restore the total on deselection. Enlarge the average and use solid bars to compare rating shares. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "5 星显示 10 条，占 50%，取消后共 20 条。",
    en: "Five stars show 10 of 20 reviews or 50%, then deselection restores 20.",
  },
});
