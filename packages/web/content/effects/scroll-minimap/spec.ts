import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: scrollMinimapSpec, instructions } = interactiveSpec({
  slug: "scroll-minimap",
  component: "ScrollMinimap",
  category: "scroll",
  input: "scroll",
  name: { zh: "滚动小地图", en: "Scroll Minimap" },
  tagline: {
    zh: "滚动图集查看当前位置，点缩略图跳转",
    en: "Scroll to track your position or select a thumbnail to jump",
  },
  description: {
    zh: "适合长页作品集和图文手册。右侧小地图按正文顺序排列缩略图，视窗框能跨越两张图，标出当前看到的部分。",
    en: "Navigate a portfolio or illustrated guide. Thumbnails follow the document order, and the frame spans adjacent prints when both are visible.",
  },
  tags: ["scroll", "minimap", "navigation"],
  params: [
    slider("width", "地图宽度", "Map width", "px", 40, 80, 4, defaults.width),
    slider("duration", "跳转时长", "Jump duration", "ms", 0, 1200, 40, defaults.duration),
  ],
  geometry: {
    zh: "四幅图各占一屏。小地图宽 width 像素，框高占四分之一。按 scrollTop / clientHeight 平移对应倍数的框高。用原生按钮跳到相应屏，按 1−(1−t)³ 缓出，用 aria-current 标出最接近的图。",
    en: "Give each of four prints one viewport. Set the map width to width pixels and its frame height to one quarter of the map. Translate the frame by scrollTop / clientHeight times its height. Use native buttons to jump with cubic ease-out and aria-current for the nearest print.",
  },
  boundary: {
    zh: "首尾两屏分别对齐地图顶端和底端。滚轮、按下指针或按 Escape 立即中止跳转，卸载时取消动画帧。",
    en: "Align the first and last screens with the top and bottom. A wheel event, pointer press, or Escape interrupts the jump. Cancel animation frames on unmount.",
  },
});
