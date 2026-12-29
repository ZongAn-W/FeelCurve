import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const gradientTextSweepSpec: EffectSpec = {
  slug: "gradient-text-sweep",
  status: "live",
  category: "text",
  name: {
  zh: "渐变扫光文字",
  en: "Gradient Text Sweep",
},
  tagline: {
  zh: "指针经过标题时一条高亮带从左向右扫过，移开后回到初始色",
  en: "A highlight band sweeps across the headline on hover and settles back to its base color when the pointer leaves",
},
  stageHint: {
  zh: "把指针移入标题或聚焦标题",
  en: "Move the pointer onto the headline or focus it",
},
  description: {
  zh: "用于落地页标题和品牌词。文字使用渐变裁切，高亮带从进入方向推进一次，结束后停在完整基础渐变上，减少动态效果时只保留静态渐变。",
  en: "For landing page headlines and brand words. The text is clipped to a gradient, one highlight band advances from the entry side, and it ends on the complete base gradient. Reduced motion keeps the gradient still.",
},
  tags: ["text", "gradient", "shine", "hover"],
  params: [
    slider("sweepMs", "扫光时长", "Sweep duration", "ms", 500, 1800, 100, 1100),
    slider("angle", "渐变角度", "Gradient angle", "°", 0, 45, 1, 18),
    slider("width", "高亮带宽度", "Band width", "%", 20, 50, 1, 32),
  ],
  stacks: interactionStacks("GradientTextSweep", "gradient-text-sweep", {
    zh: "标题可聚焦，使用 Enter 重播扫光，按 Escape 立即回到基础色，正文仍按一个完整词被朗读。扫光中移出且失去焦点时，从当前位置退回左侧起点，不循环播放或闪烁。",
    en: "Make the headline focusable, replay with Enter, reset to the base color with Escape, and keep it readable as one word. Leaving and losing focus mid-sweep rewinds from the current position to the left edge without looping or flashing.",
  }),
  sourcePath: "components/effects/GradientTextSweep.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针移入标题或聚焦标题，高亮带在 sweepMs 内从左侧扫到右侧，结束后文字停在完整基础渐变上。",
      "扫光中移出且失去焦点时，从当前位置退回左侧起点，不循环播放或闪烁。",
      "标题可聚焦，使用 Enter 重播扫光，按 Escape 立即回到基础色，正文仍按一个完整词被朗读。",
      "把 sweepMs 设为 1800ms、width 设为 50%，窄舞台内标题不换行，文字区域不超出舞台，减少动态效果时不移动高亮带。",
      "把指针移入标题或聚焦标题后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，高亮带在 sweepMs 内从左侧扫到右侧，结束后文字停在完整基础渐变上。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Move the pointer onto the headline or focus it: the band crosses from left to right within sweepMs and the word settles on its full base gradient.",
      "Leaving and losing focus mid-sweep rewinds from the current position to the left edge without looping or flashing.",
      "Make the headline focusable, replay with Enter, reset to the base color with Escape, and keep it readable as one word.",
      "At 1800ms and 50% width, the headline stays on one line inside the compact stage, and reduced motion keeps the band still.",
      "Repeat the action quickly after move the pointer onto the headline or focus it. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the band crosses from left to right within sweepMs and the word settles on its full base gradient.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
