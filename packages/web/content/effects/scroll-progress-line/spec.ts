import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const scrollProgressLineSpec: EffectSpec = {
  slug: "scroll-progress-line",
  status: "live",
  category: "scroll",
  name: {
  zh: "滚动进度线",
  en: "Scroll Progress Line",
},
  tagline: {
  zh: "在可滚动面板中向下滚动，顶部进度线按阅读比例从左向右填充",
  en: "Scroll a panel and a progress line along its top fills from left to right with reading position",
},
  stageHint: {
  zh: "在面板内向下滚动一半",
  en: "Scroll halfway down the panel",
},
  description: {
  zh: "用于长文和说明面板。进度按滚动距离除以可滚动总距离计算，以平滑插值显示在面板顶部，回到顶部时归零。",
  en: "For long copy and instruction panels. Progress is scroll distance divided by total scrollable distance, shown at the panel top through a smoothed value that returns to zero at the start.",
},
  tags: ["scroll", "progress", "indicator", "bar"],
  params: [
    slider("height", "进度线粗细", "Line height", "px", 2, 6, 1, 3),
    slider("smooth", "平滑系数", "Smoothing", "", 0.08, 0.4, 0.04, 0.2),
    slider("glow", "光晕强度", "Glow strength", "", 0, 0.8, 0.1, 0.3),
  ],
  stacks: interactionStacks("ScrollProgressLine", "scroll-progress-line", {
    zh: "滚动面板可聚焦，PageDown 与 PageUp 滚动，Home 和 End 到首尾，进度值通过 aria-valuenow 或文本状态同步。滚回顶部时进度线回到 0，滚到末尾停在 100%，页面隐藏时暂停插值并在恢复后对齐真实位置。",
    en: "Make the panel focusable, scroll with PageDown and PageUp, jump with Home and End, and expose progress through aria-valuenow or status text. At the top the line returns to 0, at the end it holds 100%, and hiding the page pauses smoothing until it realigns on return.",
  }),
  sourcePath: "components/effects/ScrollProgressLine.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在面板内向下滚动一半，顶部进度线平滑增长到约 50% 宽，颜色在滚动停止后稳定，不来回抖动。",
      "滚回顶部时进度线回到 0，滚到末尾停在 100%，页面隐藏时暂停插值并在恢复后对齐真实位置。",
      "滚动面板可聚焦，PageDown 与 PageUp 滚动，Home 和 End 到首尾，进度值通过 aria-valuenow 或文本状态同步。",
      "把 height 设为 6px、smooth 设为 0.4 时进度线不遮挡正文首行，窄舞台内容可滚动且 100% 时线宽等于面板内宽，减少动态效果时直接跳到目标比例。",
      "在面板内向下滚动一半后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，顶部进度线平滑增长到约 50% 宽，颜色在滚动停止后稳定，不来回抖动。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Scroll halfway down the panel: the line grows smoothly to about 50% width and settles without jitter once scrolling stops.",
      "At the top the line returns to 0, at the end it holds 100%, and hiding the page pauses smoothing until it realigns on return.",
      "Make the panel focusable, scroll with PageDown and PageUp, jump with Home and End, and expose progress through aria-valuenow or status text.",
      "At 6px height and 0.4 smoothing, the line clears the first text line, the compact panel still scrolls, and at 100% its width matches the inner panel. Reduced motion jumps to the target.",
      "Repeat the action quickly after scroll halfway down the panel. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the line grows smoothly to about 50% width and settles without jitter once scrolling stops.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
