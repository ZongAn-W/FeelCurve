import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const variableFontHoverSpec: EffectSpec = {
  slug: "variable-font-hover",
  status: "live",
  category: "text",
  name: {
  zh: "可变字体跟随",
  en: "Variable Font Hover",
},
  tagline: {
  zh: "指针靠近时附近字符逐渐变粗变宽，移开后恢复原字重",
  en: "Characters near the pointer grow heavier and wider, then return to their original weight",
},
  stageHint: {
  zh: "把指针从左到右扫过标题",
  en: "Sweep the pointer across the word",
},
  description: {
  zh: "用于展示字体的标题或导航。按字符与指针的距离插值字重和宽度，渐变的字重不会挤动相邻行，聚焦后也能用方向键体验。",
  en: "For type specimens and display headings. Distance from the pointer drives weight and width per character, changes never reflow neighboring lines, and keyboard arrows work after focus.",
},
  tags: ["text", "variable-font", "hover", "type"],
  params: [
    slider("weight", "最大字重", "Peak weight", "", 300, 800, 10, 720),
    slider("stretch", "最大字宽", "Peak width", "%", 70, 130, 5, 110),
    slider("duration", "过渡时长", "Transition duration", "ms", 200, 700, 20, 420),
  ],
  stacks: interactionStacks("VariableFontHover", "variable-font-hover", {
    zh: "标题可聚焦，左右方向键移动影响中心，每个字符仍按正常顺序被朗读。指针离开标题后所有字符在 duration 内恢复，标题不换行。",
    en: "Focus the headline, move the influence with Left and Right, and keep the word readable in normal order. After the pointer leaves, every character returns within duration and the headline never wraps.",
  }),
  sourcePath: "components/effects/VariableFontHover.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针从左到右扫过标题，靠近指针的字符逐渐加粗并变宽，后方字符回落到默认样式。",
      "指针离开标题后所有字符在 duration 内恢复，标题不换行。",
      "标题可聚焦，左右方向键移动影响中心，每个字符仍按正常顺序被朗读。",
      "把 weight 设为 800、stretch 设为 130%，悬停最宽字符时相邻字不重叠，标题整体宽度不变。",
      "把指针从左到右扫过标题后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，靠近指针的字符逐渐加粗并变宽，后方字符回落到默认样式。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Sweep the pointer across the word: characters near the pointer grow heavier and wider while those left behind ease back to normal.",
      "After the pointer leaves, every character returns within duration and the headline never wraps.",
      "Focus the headline, move the influence with Left and Right, and keep the word readable in normal order.",
      "At 800 weight and 130% width, hovered characters do not overlap neighbors and the headline width stays fixed.",
      "Repeat the action quickly after sweep the pointer across the word. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and characters near the pointer grow heavier and wider while those left behind ease back to normal.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
