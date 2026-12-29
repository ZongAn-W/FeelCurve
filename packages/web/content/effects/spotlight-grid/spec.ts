import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const spotlightGridSpec: EffectSpec = {
  slug: "spotlight-grid",
  status: "live",
  category: "layout",
  name: {
  zh: "鼠标聚光网格",
  en: "Spotlight Grid",
},
  tagline: {
  zh: "指针附近的网格点依次点亮，移开后逐渐复原",
  en: "Grid dots light up near the pointer and fade back after it leaves",
},
  stageHint: {
  zh: "把指针移过点阵",
  en: "Move the pointer across the dot grid",
},
  description: {
  zh: "用于功能矩阵和仪表盘背景。网格点保持静止，聚光只改变范围内点的亮度和尺寸，离开后按距离衰减回默认值。",
  en: "For feature matrices and dashboard backdrops. Dots stay still while a spotlight changes the brightness and size of nearby points, then decays back to rest.",
},
  tags: ["background", "grid", "pointer", "spotlight"],
  params: [
    slider("cell", "网格间距", "Grid cell", "px", 14, 28, 2, 20),
    slider("radius", "聚光半径", "Spotlight radius", "px", 50, 140, 10, 90),
    slider("intensity", "高光强度", "Highlight strength", "", 0.2, 0.9, 0.05, 0.55),
  ],
  stacks: interactionStacks("SpotlightGrid", "spotlight-grid", {
    zh: "舞台可聚焦，左右方向键移动聚光中心，按 Escape 回到中央。指针离开舞台后高光平滑衰减回默认亮度，不留下固定亮点。",
    en: "Make the stage focusable, move the spotlight with arrow keys, and center it with Escape. After the pointer leaves, the highlight fades back to rest with no fixed bright spot.",
  }),
  sourcePath: "components/effects/SpotlightGrid.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针移过点阵，距指针 radius 内的点变亮变大，越靠外越弱。",
      "指针离开舞台后高光平滑衰减回默认亮度，不留下固定亮点。",
      "舞台可聚焦，左右方向键移动聚光中心，按 Escape 回到中央。",
      "把 cell 设为 14px、radius 设为 140px，点阵铺满圆角舞台且移动时不跳动。",
      "把指针移过点阵后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，距指针 radius 内的点变亮变大，越靠外越弱。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Move the pointer across the dot grid: dots within radius grow brighter and larger, fading toward the edge.",
      "After the pointer leaves, the highlight fades back to rest with no fixed bright spot.",
      "Make the stage focusable, move the spotlight with arrow keys, and center it with Escape.",
      "At 14px cells and a 140px radius, dots cover the rounded stage without jumping during movement.",
      "Repeat the action quickly after move the pointer across the dot grid. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and dots within radius grow brighter and larger, fading toward the edge.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
