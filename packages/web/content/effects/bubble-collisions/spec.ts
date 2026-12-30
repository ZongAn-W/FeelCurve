import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: bubbleCollisionsSpec, instructions } = interactiveSpec({
  slug: "bubble-collisions",
  component: "BubbleCollisions",
  category: "pointer",
  input: "drag",
  name: { zh: "物理碰撞气泡", en: "Bubble Collisions" },
  tagline: {
    zh: "拖动中央气泡，周围气泡被挤开后再归位",
    en: "Drag the center bubble to push nearby bubbles aside before they return",
  },
  description: {
    zh: "适用于联系人气泡和标签分布。圆心间距小于两倍半径时，沿连心线推开相邻气泡。",
    en: "Use this for contact clusters and tag clusters. Push neighbors along the line between centers when the distance falls below two radii.",
  },
  tags: ["bubbles", "collision", "drag"],
  params: [
    slider("radius", "气泡半径", "Bubble radius", "px", 14, 22, 2, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "圆心间距小于两倍半径时，沿连心线推开相邻气泡。",
    en: "Push neighbors along the line between centers when the distance falls below two radii.",
  },
  boundary: {
    zh: "限制圆心的移动范围，所有气泡都留在边框内。",
    en: "Constrain the centers so every bubble stays inside the frame.",
  },
});
