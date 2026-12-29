import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const cursorInvertTextSpec: EffectSpec = {
  slug: "cursor-invert-text",
  status: "live",
  category: "text",
  name: {
  zh: "指针反色文字",
  en: "Cursor Invert Text",
},
  tagline: {
  zh: "指针滑过标题时圆形区域把文字和底色一起反相，移开后恢复",
  en: "A circular area inverts the headline and its backdrop as the pointer passes, then fades after it leaves",
},
  stageHint: {
  zh: "把指针移到标题文字上",
  en: "Move the pointer over the headline",
},
  description: {
  zh: "用于深色封面和大标题。圆形覆盖层使用差值混合模式，随指针移动露出反色字。圆形被舞台裁切，文字本身保持固定排版。",
  en: "For dark covers and large headings. A circular overlay uses difference blending to invert text as it moves with the pointer. The stage clips the circle while typography stays fixed.",
},
  tags: ["text", "cursor", "invert", "blend"],
  params: [
    slider("radius", "圆形半径", "Circle radius", "px", 40, 100, 10, 70),
    slider("softness", "边缘柔化", "Edge softness", "px", 2, 16, 2, 6),
    slider("ring", "外环宽度", "Ring width", "px", 1, 4, 1, 2),
  ],
  stacks: interactionStacks("CursorInvertText", "cursor-invert-text", {
    zh: "标题可聚焦，聚焦时圆形出现在舞台中央，方向键移动位置，按 Escape 隐藏，文本只被朗读一次。指针离开舞台后圆形回到默认隐藏位置，不留下反色残影，按 Escape 也立即隐藏。",
    en: "Focus the headline to reveal the circle at center, move it with arrow keys, hide it with Escape, and read the text once. When the pointer leaves, the circle returns to its hidden rest position with no residual inversion, and Escape hides it too.",
  }),
  sourcePath: "components/effects/CursorInvertText.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针移到标题文字上，指针周围出现圆形反色区，区域内文字和背景同时反相，边缘按 softness 柔和过渡。",
      "指针离开舞台后圆形回到默认隐藏位置，不留下反色残影，按 Escape 也立即隐藏。",
      "标题可聚焦，聚焦时圆形出现在舞台中央，方向键移动位置，按 Escape 隐藏，文本只被朗读一次。",
      "把 radius 设为 100px、softness 设为 16px 时圆形不超出舞台裁切，标题保持不换行，减少动态效果时保持静态反色区或隐藏圆形。",
      "把指针移到标题文字上后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，指针周围出现圆形反色区，区域内文字和背景同时反相，边缘按 softness 柔和过渡。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Move the pointer over the headline: a circular inverse appears around the pointer, inverting text and background together with a softness edge.",
      "When the pointer leaves, the circle returns to its hidden rest position with no residual inversion, and Escape hides it too.",
      "Focus the headline to reveal the circle at center, move it with arrow keys, hide it with Escape, and read the text once.",
      "At a 100px radius and 16px softness, the circle stays clipped, the headline keeps one line, and reduced motion keeps the circle still or hides it.",
      "Repeat the action quickly after move the pointer over the headline. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and a circular inverse appears around the pointer, inverting text and background together with a softness edge.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
