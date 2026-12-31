import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: splitResizerSpec, instructions } = interactiveSpec({
  slug: "split-resizer",
  component: "SplitResizer",
  category: "layout",
  input: "range",
  name: { zh: "双栏宽度调节", en: "Split Resizer" },
  tagline: { zh: "拖动分隔线，左右两栏同步伸缩", en: "Drag the divider to resize both panes" },
  description: {
    zh: "适用于编辑器预览和并排阅读。按容器宽度计算左栏占比，双击恢复等分。",
    en: "Use this for editor previews and side-by-side reading. Derive the left share from container width and double-click for equal panes.",
  },
  tags: ["layout", "resize", "divider"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按容器宽度计算左栏占比，双击恢复等分。",
    en: "Derive the left share from container width and double-click for equal panes.",
  },
  boundary: {
    zh: "拖到边缘仍给另一栏留出 20%。",
    en: "At either edge the smaller pane keeps 20%.",
  },
});
