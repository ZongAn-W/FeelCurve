import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: viewFlipSpec, instructions } = interactiveSpec({
  slug: "view-flip",
  component: "ViewFlip",
  category: "pointer",
  input: "button",
  name: { zh: "视图翻面键", en: "View Flip" },
  tagline: {
    zh: "点翻面键，内容在列表和网格之间换位",
    en: "Flip the control to rearrange a list into a grid",
  },
  description: {
    zh: "适用于图库浏览和列表布局。翻面半圈，同时按两种坐标排列四个缩略图。",
    en: "Use this for gallery browsing and list layouts. Rotate a half turn and move four thumbnails between two sets of coordinates.",
  },
  tags: ["button", "view", "switch"],
  params: [
    slider("radius", "圆角半径", "Corner radius", "px", 2, 14, 2, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "翻面半圈，同时按两种坐标排列四个缩略图。",
    en: "Rotate a half turn and move four thumbnails between two sets of coordinates.",
  },
  boundary: { zh: "连切 2 次，四张图回到原位置。", en: "Two switches restore all four positions." },
});
