import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const scrollSquiggleProgressSpec: EffectSpec = {
  slug: "scroll-squiggle-progress",
  status: "live",
  category: "scroll",
  name: {
  zh: "波浪路径进度",
  en: "Squiggle Path Progress",
},
  tagline: {
  zh: "滚动面板时，一条波浪线从起点沿路径逐渐画出，线头的小圆点跟随端点",
  en: "Scroll the panel and a wavy line draws from its start while a small dot rides the current endpoint",
},
  stageHint: {
  zh: "在面板中向下滚动一半",
  en: "Scroll halfway down the panel",
},
  description: {
  zh: "用于引导步骤和故事线的进度反馈。路径由固定振幅与波长的平滑曲线生成，描边长度映射为滚动进度，线头圆点与路径端点保持重合。",
  en: "For guided steps and story progress. A smooth path uses fixed amplitude and wavelength. Stroke length maps to scroll progress, and a dot stays anchored to the current endpoint.",
},
  tags: ["scroll", "progress", "svg", "path"],
  params: [
    slider("amplitude", "波浪振幅", "Wave amplitude", "px", 6, 18, 2, 10),
    slider("wavelength", "波长", "Wavelength", "px", 36, 84, 8, 60),
    slider("stroke", "描边粗细", "Stroke width", "px", 2, 6, 1, 3),
  ],
  stacks: interactionStacks("ScrollSquiggleProgress", "scroll-squiggle-progress", {
    zh: "滚动面板可聚焦，ArrowDown 与 PageUp 可滚动，Home 与 End 到首尾，进度百分比在可读状态区同步。滚回顶部时波浪线缩回起点且圆点回到起点，滚到底部时整条路径可见且圆点停在终点。",
    en: "Make the panel focusable, scroll with ArrowDown and PageUp, jump with Home and End, and sync progress percent to a readable status. At the top the line retracts and the dot returns to the start; at the bottom the whole path is visible and the dot rests at its end.",
  }),
  sourcePath: "components/effects/ScrollSquiggleProgress.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在面板中向下滚动一半，波浪线露出约一半路径，线头圆点贴住当前端点，未露出的后半段保持隐藏。",
      "滚回顶部时波浪线缩回起点且圆点回到起点，滚到底部时整条路径可见且圆点停在终点。",
      "滚动面板可聚焦，ArrowDown 与 PageUp 可滚动，Home 与 End 到首尾，进度百分比在可读状态区同步。",
      "把 amplitude 设为 18px、wavelength 设为 36px 时波浪不越出 SVG 区域，窄舞台内路径完整可见，减少动态效果时直接按进度显示整段描边。",
      "在面板中向下滚动一半后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，波浪线露出约一半路径，线头圆点贴住当前端点，未露出的后半段保持隐藏。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Scroll halfway down the panel: about half the path appears, the dot sits on the current endpoint, and the unrevealed half stays hidden.",
      "At the top the line retracts and the dot returns to the start; at the bottom the whole path is visible and the dot rests at its end.",
      "Make the panel focusable, scroll with ArrowDown and PageUp, jump with Home and End, and sync progress percent to a readable status.",
      "At 18px amplitude and a 36px wavelength, the wave stays inside the SVG, fits the compact stage, and reduced motion displays the stroked portion directly.",
      "Repeat the action quickly after scroll halfway down the panel. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and about half the path appears, the dot sits on the current endpoint, and the unrevealed half stays hidden.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
