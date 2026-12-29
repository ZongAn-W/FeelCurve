import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const drawCheckboxSpec: EffectSpec = {
  slug: "draw-checkbox",
  status: "live",
  category: "pointer",
  name: {
  zh: "描边勾选复选框",
  en: "Drawn Checkbox",
},
  tagline: {
  zh: "点按时方框轻弹，勾号沿路径逐步画出，取消时倒序收回",
  en: "Tap to bounce the box while the check draws along its path, then reverses on untick",
},
  stageHint: {
  zh: "点按方框切换勾选状态",
  en: "Tap the box to toggle it",
},
  description: {
  zh: "用于待办与偏好项。勾选由底色填充和路径描边共同表达，取消时先收回勾号再清空底色，减少动态效果时直接切换终态。",
  en: "For todos and preferences. Fill and stroke drawing create the checked state. Unticking retracts the check before clearing the fill, and reduced motion jumps to the end state.",
},
  tags: ["checkbox", "check", "svg", "toggle"],
  params: [
    slider("size", "方框边长", "Box size", "px", 28, 44, 4, 36),
    slider("drawMs", "描边时长", "Draw duration", "ms", 220, 600, 20, 360),
    slider("bounce", "点击放大", "Tap scale", "", 1, 1.12, 0.02, 1.04),
  ],
  stacks: interactionStacks("DrawCheckbox", "draw-checkbox", {
    zh: "方框可聚焦并支持空格切换，使用 checkbox 语义与 aria-checked，焦点环留在方框外。动画进行中连续点按，以最后一次状态为准，不出现半截勾号或重复计时器。",
    en: "Make the box focusable with Space toggling it, use checkbox semantics and aria-checked, and keep the focus ring outside the box. Tapping again mid-animation follows the latest state without a half check or duplicate timers.",
  }),
  sourcePath: "components/effects/DrawCheckbox.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按方框切换勾选状态，勾选时底色填充、勾号在 drawMs 内沿路径画出，取消时勾号先收回再清空底色。",
      "动画进行中连续点按，以最后一次状态为准，不出现半截勾号或重复计时器。",
      "方框可聚焦并支持空格切换，使用 checkbox 语义与 aria-checked，焦点环留在方框外。",
      "把 size 设为 44px、drawMs 设为 600ms，勾号在放大阶段不超出舞台圆角，无脚本时状态文字仍可读。",
      "点按方框切换勾选状态后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，勾选时底色填充、勾号在 drawMs 内沿路径画出，取消时勾号先收回再清空底色。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Tap the box to toggle it: checking fills the box and draws the check within drawMs, while unticking retracts the check before clearing the fill.",
      "Tapping again mid-animation follows the latest state without a half check or duplicate timers.",
      "Make the box focusable with Space toggling it, use checkbox semantics and aria-checked, and keep the focus ring outside the box.",
      "At 44px and 600ms, the check stays inside the stage during the scale pulse, and the state label stays readable without scripts.",
      "Repeat the action quickly after tap the box to toggle it. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and checking fills the box and draws the check within drawMs, while unticking retracts the check before clearing the fill.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
