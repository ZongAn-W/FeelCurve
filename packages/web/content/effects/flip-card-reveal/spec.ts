import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const flipCardRevealSpec: EffectSpec = {
  slug: "flip-card-reveal",
  status: "live",
  category: "pointer",
  name: {
  zh: "点击翻面卡片",
  en: "Flip Card Reveal",
},
  tagline: {
  zh: "点按卡片向前翻转 180°，背面信息滑入，再点一次翻回",
  en: "Tap a card to flip it 180 degrees and reveal the back, then tap again to turn it over",
},
  stageHint: {
  zh: "点按卡片正面",
  en: "Tap the front face",
},
  description: {
  zh: "适合人物、套餐和卡片详情。翻转使用透视和预旋转的背面层，键盘与读屏只接触当前可见的一面，卡片高度保持不变。",
  en: "For profiles, plans, and card details. A perspective flip and pre-rotated back layer present the new side. Keyboard and screen reader users reach only the visible face, and card height stays fixed.",
},
  tags: ["card", "flip", "3d", "click"],
  params: [
    slider("flipMs", "翻转时长", "Flip duration", "ms", 300, 800, 20, 520),
    slider("perspective", "透视距离", "Perspective", "px", 700, 1400, 100, 1000),
    slider("lift", "翻起高度", "Lift", "px", 2, 12, 2, 6),
  ],
  stacks: interactionStacks("FlipCardReveal", "flip-card-reveal", {
    zh: "卡片用按钮语义承载，Enter 与空格可翻转，用说明文字标明当前面或同步 aria-pressed。翻转中再次点按或按 Escape 时，从当前角度转向最新一面，不跳回起点或出现两面重叠。",
    en: "Use button semantics, flip with Enter and Space, and indicate the current face through a label or aria-pressed. Tapping again mid-turn or pressing Escape turns from the current angle toward the newest face without jumping back or overlapping faces.",
  }),
  sourcePath: "components/effects/FlipCardReveal.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按卡片正面，卡片在 flipMs 内绕垂直轴翻到背面，背面文字在翻转后半段保持正向可读。",
      "翻转中再次点按或按 Escape 时，从当前角度转向最新一面，不跳回起点或出现两面重叠。",
      "卡片用按钮语义承载，Enter 与空格可翻转，用说明文字标明当前面或同步 aria-pressed。",
      "把 perspective 设为 700px、flipMs 设为 800ms 时，卡片四角不穿出舞台，减少动态效果下直接切换面。",
      "点按卡片正面后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，卡片在 flipMs 内绕垂直轴翻到背面，背面文字在翻转后半段保持正向可读。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Tap the front face: within flipMs the card turns to the back, where text stays upright and readable during the second half of the turn.",
      "Tapping again mid-turn or pressing Escape turns from the current angle toward the newest face without jumping back or overlapping faces.",
      "Use button semantics, flip with Enter and Space, and indicate the current face through a label or aria-pressed.",
      "At 700px perspective and 800ms flips, corners stay inside the stage, and reduced motion switches faces immediately.",
      "Repeat the action quickly after tap the front face. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and within flipMs the card turns to the back, where text stays upright and readable during the second half of the turn.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
