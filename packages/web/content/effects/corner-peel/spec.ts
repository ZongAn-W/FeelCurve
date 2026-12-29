import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const cornerPeelSpec: EffectSpec = {
  slug: "corner-peel",
  status: "live",
  category: "pointer",
  name: {
  zh: "贴纸卷角",
  en: "Corner Peel",
},
  tagline: {
  zh: "拖动右下角向内掀起卷角，松手后回弹或翻到背面",
  en: "Drag the lower right corner inward to peel it, then release to return or flip to the back",
},
  stageHint: {
  zh: "从右下角沿对角线向左上方拖动",
  en: "Drag diagonally up and left from the lower right corner",
},
  description: {
  zh: "用于图片卡片和票券。卷角跟随指针行程，超过一半后松手翻到背面，提前松手则弹回贴平。拖动时下方页面保持不动。",
  en: "For image cards and tickets. The peeled corner follows pointer travel. Releasing past halfway flips to the back, and releasing earlier returns it flat. The page underneath stays put.",
},
  tags: ["peel", "corner", "drag", "sticker"],
  params: [
    slider("corner", "卷角尺寸", "Corner size", "px", 36, 72, 4, 52),
    slider("peel", "翻面行程", "Peel travel", "px", 80, 160, 10, 120),
    slider("springMs", "回弹时长", "Return duration", "ms", 180, 480, 20, 300),
  ],
  stacks: interactionStacks("CornerPeel", "corner-peel", {
    zh: "卡片可聚焦，按 Enter 或空格在正面和背面间切换，并读出当前面名称。未越线松手、按 Escape 或触发 pointercancel 时，卷角在 springMs 内贴回且卡片保持正面。",
    en: "Focus the card, flip with Enter or Space, and announce the current side. Releasing before halfway, Escape, or pointercancel lays the corner flat within springMs and keeps the front visible.",
  }),
  sourcePath: "components/effects/CornerPeel.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从右下角沿对角线向左上方拖动，卷角跟随指针掀起并露出背面，越过一半行程松手后翻面，否则弹回正面。",
      "未越线松手、按 Escape 或触发 pointercancel 时，卷角在 springMs 内贴回且卡片保持正面。",
      "卡片可聚焦，按 Enter 或空格在正面和背面间切换，并读出当前面名称。",
      "把 corner 设为 72px、peel 设为 160px 时，卷角不超出卡片边界，翻面后正面内容不可聚焦。",
      "从右下角沿对角线向左上方拖动后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，卷角跟随指针掀起并露出背面，越过一半行程松手后翻面，否则弹回正面。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag diagonally up and left from the lower right corner: the corner lifts with the pointer to expose the back, then flips after release past halfway or returns to the front otherwise.",
      "Releasing before halfway, Escape, or pointercancel lays the corner flat within springMs and keeps the front visible.",
      "Focus the card, flip with Enter or Space, and announce the current side.",
      "At a 72px corner and 160px travel, the fold stays inside the card and front controls leave the tab order when flipped.",
      "Repeat the action quickly after drag diagonally up and left from the lower right corner. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the corner lifts with the pointer to expose the back, then flips after release past halfway or returns to the front otherwise.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
