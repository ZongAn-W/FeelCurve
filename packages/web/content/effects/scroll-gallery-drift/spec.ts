import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const scrollGalleryDriftSpec: EffectSpec = {
  slug: "scroll-gallery-drift",
  status: "live",
  category: "scroll",
  name: {
  zh: "滚动驱动横向画廊",
  en: "Scroll-Driven Gallery Drift",
},
  tagline: {
  zh: "上下滚动纵向面板时，下方卡片轨道按滚动进度横向平移",
  en: "Scroll a vertical panel and its horizontal card track drifts in proportion to progress",
},
  stageHint: {
  zh: "在面板中从上向下滚动",
  en: "Scroll downward through the panel",
},
  description: {
  zh: "用于作品展示和章节插图。纵向滚动距离映射为横向位移，卡片轨道两端由遮罩裁切，回到顶部时画廊回到起始位置。",
  en: "For showcases and chapter art. Vertical scroll maps to horizontal travel, masks clip both ends of the track, and the gallery returns to its start at the top.",
},
  tags: ["scroll", "horizontal", "gallery", "drift"],
  params: [
    slider("drift", "横移比例", "Drift ratio", "%", 20, 70, 5, 45),
    slider("gap", "卡片间距", "Card gap", "px", 6, 14, 2, 8),
    slider("cards", "卡片数量", "Card count", "", 4, 7, 1, 5),
  ],
  stacks: interactionStacks("ScrollGalleryDrift", "scroll-gallery-drift", {
    zh: "面板可聚焦，方向键滚动纵向内容，Home 与 End 到首尾，焦点进入卡片时其边缘保持可见。滚回顶部时轨道回到起点，卡片两端由遮罩裁切且不穿出面板圆角。",
    en: "Make the panel focusable, scroll it with arrow keys and Home or End, and keep a focused card visible within the mask. At the top the track returns to its start, and masks clip cards without letting them leave the rounded panel.",
  }),
  sourcePath: "components/effects/ScrollGalleryDrift.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在面板中从上向下滚动，画廊轨道随纵向进度向左平移，越接近底部横向位移越大，卡片不被拉伸变形。",
      "滚回顶部时轨道回到起点，卡片两端由遮罩裁切且不穿出面板圆角。",
      "面板可聚焦，方向键滚动纵向内容，Home 与 End 到首尾，焦点进入卡片时其边缘保持可见。",
      "把 drift 设为 70%、cards 设为 7 时轨道位移不超过自身溢出宽度，窄舞台内卡片可辨认，减少动态效果时不随滚动平移并保留首屏卡片。",
      "在面板中从上向下滚动后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，画廊轨道随纵向进度向左平移，越接近底部横向位移越大，卡片不被拉伸变形。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Scroll downward through the panel: the gallery track drifts left with vertical progress, traveling farther near the bottom while card proportions stay intact.",
      "At the top the track returns to its start, and masks clip cards without letting them leave the rounded panel.",
      "Make the panel focusable, scroll it with arrow keys and Home or End, and keep a focused card visible within the mask.",
      "At 70% drift and seven cards, travel stays within the track overflow, cards remain recognizable in the compact stage, and reduced motion keeps the first screen of cards still.",
      "Repeat the action quickly after scroll downward through the panel. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the gallery track drifts left with vertical progress, traveling farther near the bottom while card proportions stay intact.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
