import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: compositionGridSpec, instructions } = interactiveSpec({
  slug: "composition-grid",
  component: "CompositionGrid",
  category: "layout",
  input: "button",
  name: { zh: "画幅构图参考板", en: "Composition Grid" },
  tagline: {
    zh: "切换画幅和网格，辅助线滑到新的构图位置",
    en: "Switch ratios and grids to slide guides into place",
  },
  description: {
    zh: "适用于相机取景和封面裁剪。保持画幅高度，网格按三分点或黄金分割点定位。",
    en: "Use this for camera framing and cover cropping. Hold height fixed and place guides at thirds or golden sections.",
  },
  tags: ["layout", "photo", "framing"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "保持画幅高度，网格按三分点或黄金分割点定位。",
    en: "Hold height fixed and place guides at thirds or golden sections.",
  },
  boundary: {
    zh: "切换到 1:1 后宽高相同，辅助线不越界。",
    en: "At 1:1 width equals height and guides stay inside.",
  },
});
