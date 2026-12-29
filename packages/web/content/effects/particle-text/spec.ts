import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const particleTextSpec: EffectSpec = {
  slug: "particle-text",
  status: "live",
  category: "text",
  name: {
  zh: "文字粒子聚散",
  en: "Particle Text",
},
  tagline: {
  zh: "粒子聚成文字，点按后向外散开，再在 gatherMs 内重新归位",
  en: "Particles form a word, scatter outward on tap, and regroup within gatherMs",
},
  stageHint: {
  zh: "点按粒子文字",
  en: "Tap the particle word",
},
  description: {
  zh: "用于标题强调。程序从隐藏文字采样目标点，粒子先扩散再收拢成字形，点按时再次散开，屏幕阅读器只读一次原文。",
  en: "For headline emphasis. Particles sample target points from hidden text, gather into the letterforms, and burst apart on tap. Screen readers hear the source word once.",
},
  tags: ["text", "particles", "canvas", "gather"],
  params: [
    slider("count", "粒子数量", "Particle count", "", 60, 160, 10, 100),
    slider("gatherMs", "聚合时长", "Gather duration", "ms", 600, 1800, 100, 1000),
    slider("scatter", "散开距离", "Scatter distance", "px", 40, 120, 10, 80),
  ],
  stacks: interactionStacks("ParticleText", "particle-text", {
    zh: "舞台旁保留可读的原文，画布不进入 Tab 顺序，键盘不会丢失标题内容。聚合过程中再次点按会从当前坐标重新散开，不复制粒子或叠加目标点。",
    en: "Keep the source word readable outside the canvas and out of the tab order so keyboard users keep the title text. Tapping during a gather scatters from current positions without duplicating particles or targets.",
  }),
  sourcePath: "components/effects/ParticleText.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按粒子文字，粒子向外散开并减速，随后在 gatherMs 内重新聚成原文字。",
      "聚合过程中再次点按会从当前坐标重新散开，不复制粒子或叠加目标点。",
      "舞台旁保留可读的原文，画布不进入 Tab 顺序，键盘不会丢失标题内容。",
      "把 count 设为 160、gatherMs 设为 1800 且 scatter 设为 120px，粒子在画布边界内聚合，完成后字形完整可辨。",
      "点按粒子文字后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，粒子向外散开并减速，随后在 gatherMs 内重新聚成原文字。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Tap the particle word: particles burst outward, slow down, and regroup into the original word within gatherMs.",
      "Tapping during a gather scatters from current positions without duplicating particles or targets.",
      "Keep the source word readable outside the canvas and out of the tab order so keyboard users keep the title text.",
      "At 160 particles, 1800ms gather, and 120px scatter, particles stay inside the canvas and finish as a legible word.",
      "Repeat the action quickly after tap the particle word. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and particles burst outward, slow down, and regroup into the original word within gatherMs.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
