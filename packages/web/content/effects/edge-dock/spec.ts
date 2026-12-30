import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: edgeDockSpec, instructions } = interactiveSpec({
  slug: "edge-dock",
  component: "EdgeDock",
  category: "pointer",
  input: "drag",
  name: { zh: "靠边悬浮键", en: "Edge Dock" },
  tagline: {
    zh: "横拖悬浮键，松手后滑到最近一侧",
    en: "Drag sideways and release to dock at the nearer edge",
  },
  description: {
    zh: "适用于悬浮导航和地图定位。按按钮中心与舞台中线的相对位置决定停靠边，轻点换边。",
    en: "Use this for floating navigation and map shortcuts. Compare the button center with the stage midpoint on release and tap to swap sides.",
  },
  tags: ["button", "drag", "dock"],
  params: [
    slider("inset", "边缘留白", "Edge inset", "px", 6, 30, 2, defaults.inset),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按按钮中心与舞台中线的相对位置决定停靠边，轻点换边。",
    en: "Compare the button center with the stage midpoint on release and tap to swap sides.",
  },
  boundary: {
    zh: "拖过中线按 Escape 回到原侧，单击只换边 1 次。",
    en: "Escape restores the original side and a click swaps sides once.",
  },
});
