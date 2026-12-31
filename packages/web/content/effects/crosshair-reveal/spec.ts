import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: crosshairRevealSpec, instructions } = interactiveSpec({
  slug: "crosshair-reveal",
  component: "CrosshairReveal",
  category: "pointer",
  input: "drag",
  name: { zh: "十字线揭图", en: "Crosshair Reveal" },
  tagline: {
    zh: "拖动十字线，给左上角的线稿上色",
    en: "Drag the crosshair to color the drawing from the upper left",
  },
  description: {
    zh: "适合对照插画上色前后的细节。两层图保持对齐，拖动交点可同时改动彩色区域的宽和高，松手后吸附到网格。",
    en: "Compare line art with the finished illustration. Drag the handle to resize the color layer along both axes. Release to snap it to the grid.",
  },
  tags: ["crosshair", "image", "clip-path"],
  params: [
    slider("grid", "网格间距", "Grid spacing", "%", 5, 25, 5, defaults.grid),
    slider("duration", "吸附时长", "Snap duration", "ms", 0, 500, 20, defaults.duration),
  ],
  geometry: {
    zh: "从横纵各 60% 开始。将指针坐标换算成图内百分比，用 inset 裁出左上矩形。拖动时实时跟随，松手后两轴分别吸附至最近的 grid 刻度，等距时向上取整。方向键每次移动一格，回车切换全图与初始位置。",
    en: "Start at 60% on both axes. Convert pointer coordinates to local percentages. Clip the upper left rectangle with inset. Track the pointer directly, then snap each axis to its nearest grid stop on release, rounding ties up. Move one stop per arrow key and toggle full color or reset with Enter.",
  },
  boundary: {
    zh: "两轴都可到达 0% 和 100%。越界时限制在图内，取消或失焦时回到上次落点。",
    en: "Both axes reach 0% and 100%. Clamp to the image and restore the last position on cancellation or blur.",
  },
});
