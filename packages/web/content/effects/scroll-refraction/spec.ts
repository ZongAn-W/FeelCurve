import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: scrollRefractionSpec, instructions } = interactiveSpec({
  slug: "scroll-refraction",
  component: "ScrollRefraction",
  category: "scroll",
  input: "scroll",
  name: { zh: "滚动边缘折射", en: "Scroll Refraction" },
  tagline: {
    zh: "在画面内滚动，观察上下边缘的弯曲和彩边",
    en: "Scroll inside the image to see lines bend and colors split at both edges",
  },
  description: {
    zh: "适合插画长卷和展览导览。上下边缘的色彩沿不同方向错开，画面中央保留原色。",
    en: "Frame a collection of illustrations or an exhibition guide. Colors split near the upper and lower edges while the center stays sharp.",
  },
  tags: ["scroll", "refraction", "rgb"],
  params: [
    slider("dispersion", "色散距离", "Color separation", "px", 2, 32, 2, defaults.dispersion),
    slider("distance", "滚动行程", "Scroll distance", "px", 320, 1200, 40, defaults.distance),
  ],
  geometry: {
    zh: "将三幅画纵向拼接，按滚动进度移动两屏。画布为 560 × 336，上下各 100 行内取 t = 1−边距 / 100，权重 w = t²(3−2t)。采样点横向向中心收拢 24% × w，纵向朝内偏移 52w 像素。红蓝通道反向偏移，水平偏移量为 dispersion × w，垂直偏移量为其 55%。提供原图对比按钮，切换时保持位置。开启减少动态效果时默认展示原图。",
    en: "Stack three prints vertically and scroll across two screens. In the outer 100 rows of a 560 × 336 canvas, use t = 1−edge distance / 100 and w = t²(3−2t). Pull samples 24% × w toward the horizontal center and 52w pixels inward vertically. Offset red and blue in opposite directions by dispersion × w horizontally and 55% of that vertically. Allow comparison with the original at the same position. Default to the original for reduced motion.",
  },
  boundary: {
    zh: "到达中点时正好显示第二幅，回滚到顶还原第一幅。调整行程时保留浏览进度，边界处可继续滚动页面。",
    en: "Show the second print at halfway and the first at the top. Preserve progress on distance changes and let the page scroll at either end.",
  },
});
