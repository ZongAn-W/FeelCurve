import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const expandingPanelsSpec: EffectSpec = {
  slug: "expanding-panels",
  status: "live",
  category: "layout",
  name: {
  zh: "伸展图文面板",
  en: "Expanding Image Panels",
},
  tagline: {
  zh: "悬停或点按另一块面板时，它平滑变宽并在底部露出说明，其他面板收窄",
  en: "Hover or press a panel to widen it and reveal its caption along the bottom while the others narrow",
},
  stageHint: {
  zh: "点按或聚焦另一块面板",
  en: "Press or focus another panel",
},
  description: {
  zh: "用于旅行目的地和作品分栏。面板在同一行共享宽度，活动项占据主要空间并淡入标题，非活动项保留编号；焦点或指针切换时只过渡宽度权重。",
  en: "For destinations and split portfolios. Panels share one row. The active one gets most of the space and fades in its caption while inactive panels keep a short index. Only width weights transition.",
},
  tags: ["cards", "expand", "flex", "caption"],
  params: [
    slider("panels", "面板数量", "Panel count", "", 3, 5, 1, 4),
    slider("expandMs", "展开时长", "Expand duration", "ms", 240, 600, 20, 420),
    slider("inactive", "未选中占比", "Inactive share", "%", 32, 58, 2, 42),
  ],
  stacks: interactionStacks("ExpandingPanels", "expanding-panels", {
    zh: "面板使用按钮或 tab 语义可聚焦，左右方向键切换活动项，Enter 不拦截，aria-expanded 与标题同步。快速连续切换时以最新目标为准，中间面板不残留活动样式或半透明遮挡。",
    en: "Use button or tab semantics, activate panels with Left and Right, leave Enter unclaimed, and sync aria-expanded with the caption. Rapid switches settle on the latest target with no leftover active styles or translucent overlays.",
  }),
  sourcePath: "components/effects/ExpandingPanels.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按或聚焦另一块面板，目标面板在 expandMs 内扩展到活动宽度并淡入说明，其他面板收窄到 inactive 占比，内容不溢出窄条。",
      "快速连续切换时以最新目标为准，中间面板不残留活动样式或半透明遮挡。",
      "面板使用按钮或 tab 语义可聚焦，左右方向键切换活动项，Enter 不拦截，aria-expanded 与标题同步。",
      "把 panels 设为 5、inactive 设为 58% 时五个面板仍在舞台内，活动项标题完整可读，减少动态效果时直接切换宽度。",
      "点按或聚焦另一块面板后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，目标面板在 expandMs 内扩展到活动宽度并淡入说明，其他面板收窄到 inactive 占比，内容不溢出窄条。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press or focus another panel: the target widens within expandMs and fades in its caption while others narrow to the inactive share without text overflow.",
      "Rapid switches settle on the latest target with no leftover active styles or translucent overlays.",
      "Use button or tab semantics, activate panels with Left and Right, leave Enter unclaimed, and sync aria-expanded with the caption.",
      "At five panels and a 58% inactive share, all cards fit the stage, the active caption stays readable, and reduced motion changes widths instantly.",
      "Repeat the action quickly after press or focus another panel. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the target widens within expandMs and fades in its caption while others narrow to the inactive share without text overflow.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
