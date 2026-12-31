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
    zh: "固定原图和画幅高度，从 16:9 切到 1:1 时遮暗框外。三分线和黄金分割线跟随取景框。拖动方框或按左右键移动取景位置，Escape 取消拖动。",
    en: "Keep the source and frame height fixed. Dim the area outside the square crop. Position thirds or golden guides within the frame. Drag or use arrow keys to reframe horizontally. Escape cancels a drag.",
  },
  boundary: {
    zh: "切换到 1:1 后宽高相同，辅助线不越界。",
    en: "At 1:1 width equals height and guides stay inside.",
  },
});
