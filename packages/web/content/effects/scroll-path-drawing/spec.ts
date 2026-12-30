import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: scrollPathDrawingSpec, instructions } = interactiveSpec({
  slug: "scroll-path-drawing",
  component: "ScrollPathDrawing",
  category: "scroll",
  input: "scroll",
  name: { zh: "滚动路径绘制", en: "Scroll Path Drawing" },
  tagline: {
    zh: "滚动时沿曲线描线，回滚时逐段擦除",
    en: "Scroll to trace the curve and reverse to erase it",
  },
  description: {
    zh: "适用于路线回放和插画描线。把 SVG 路径长度归一化为 1，虚线偏移等于 1 减进度。",
    en: "Use this for route playback and illustration outlines. Normalize SVG pathLength to one and set strokeDashoffset to one minus progress.",
  },
  tags: ["scroll", "svg", "stroke"],
  params: [
    slider("width", "线宽", "Stroke width", "px", 2, 10, 1, defaults.width),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1000, 50, defaults.distance),
  ],
  geometry: {
    zh: "把 SVG 路径长度归一化为 1，虚线偏移等于 1 减进度。",
    en: "Normalize SVG pathLength to one and set strokeDashoffset to one minus progress.",
  },
  boundary: {
    zh: "滚到一半时恰好描出半条路径。",
    en: "Draw exactly half of the path at the midpoint.",
  },
});
