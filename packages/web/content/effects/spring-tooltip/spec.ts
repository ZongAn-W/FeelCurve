import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const springTooltipSpec: EffectSpec = {
  slug: "spring-tooltip",
  status: "live",
  category: "layout",
  name: {
  zh: "弹性跟随提示",
  en: "Spring Tooltip",
},
  tagline: {
  zh: "在三个图标按钮间移动指针或焦点，提示气泡带着箭头跟到当前按钮上方",
  en: "Hover or focus among three icon buttons and a tooltip with an arrow follows the active button",
},
  stageHint: {
  zh: "将指针从第一个图标移到第三个图标",
  en: "Move the pointer from the first icon to the third",
},
  description: {
  zh: "用于图标工具栏。气泡记录上一个锚点，移动时按 springMs 过渡位置和宽度，靠近舞台边缘时翻到按钮下方，焦点离开后隐藏。",
  en: "For icon toolbars. The bubble moves and resizes from its previous anchor within springMs, flips below the button near the stage edge, and hides when focus leaves the toolbar.",
},
  tags: ["tooltip", "popover", "hover", "spring"],
  params: [
    slider("offset", "气泡间距", "Tooltip offset", "px", 6, 16, 2, 10),
    slider("springMs", "移动时长", "Move duration", "ms", 140, 420, 20, 240),
    slider("arrow", "箭头尺寸", "Arrow size", "px", 4, 10, 2, 6),
  ],
  stacks: interactionStacks("SpringTooltip", "spring-tooltip", {
    zh: "每个图标按钮提供中英文可访问名称，Tab 聚焦时显示对应提示，左右方向键可在同一行按钮间移动焦点。指针离开工具栏后提示隐藏，键盘焦点仍在按钮时保持显示，按 Escape 立即隐藏。",
    en: "Give each icon button an accessible name, show its tip on Tab focus, and move focus among the row with Left and Right. Leaving the toolbar hides the tip unless keyboard focus remains on a button, and Escape hides it immediately.",
  }),
  sourcePath: "components/effects/SpringTooltip.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "将指针从第一个图标移到第三个图标，气泡带着箭头从第一个按钮上方平滑移到第三个按钮上方，宽度适配文字且不跳回第一个按钮。",
      "指针离开工具栏后提示隐藏，键盘焦点仍在按钮时保持显示，按 Escape 立即隐藏。",
      "每个图标按钮提供中英文可访问名称，Tab 聚焦时显示对应提示，左右方向键可在同一行按钮间移动焦点。",
      "把 offset 设为 16px、arrow 设为 10px 时气泡不超出窄舞台左右边缘，靠近顶部会自动翻到下方，减少动态效果时直接出现。",
      "将指针从第一个图标移到第三个图标后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，气泡带着箭头从第一个按钮上方平滑移到第三个按钮上方，宽度适配文字且不跳回第一个按钮。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Move the pointer from the first icon to the third: the bubble and arrow glide from above the first button to above the third, resizing to the label without jumping back.",
      "Leaving the toolbar hides the tip unless keyboard focus remains on a button, and Escape hides it immediately.",
      "Give each icon button an accessible name, show its tip on Tab focus, and move focus among the row with Left and Right.",
      "At 16px offset and a 10px arrow, the bubble stays within the compact stage sides, flips below near the top, and appears instantly with reduced motion.",
      "Repeat the action quickly after move the pointer from the first icon to the third. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the bubble and arrow glide from above the first button to above the third, resizing to the label without jumping back.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
