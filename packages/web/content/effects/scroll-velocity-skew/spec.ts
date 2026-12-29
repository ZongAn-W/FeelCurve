import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const scrollVelocitySkewSpec: EffectSpec = {
  slug: "scroll-velocity-skew",
  status: "live",
  category: "scroll",
  name: {
  zh: "滚动速度倾斜",
  en: "Scroll Velocity Skew",
},
  tagline: {
  zh: "快速滚动列表时行内容随速度轻微倾斜，停下后回正",
  en: "Fast scrolling tilts list rows slightly in proportion to speed, and they straighten after stopping",
},
  stageHint: {
  zh: "在面板中快速上下滚动",
  en: "Scroll quickly up and down inside the panel",
},
  description: {
  zh: "用于作品清单和文字列表。滚动速度决定倾斜角和水平错位，每行单独变换，不改变布局位置，速度归零后按阻尼回正。",
  en: "For work indexes and text lists. Scroll velocity drives tilt and sideways offset per row with independent transforms. Layout positions stay fixed, and rows level out after velocity falls.",
},
  tags: ["scroll", "velocity", "skew", "list"],
  params: [
    slider("maxSkew", "最大倾斜", "Max tilt", "°", 1, 8, 1, 4),
    slider("damping", "速度衰减", "Velocity damping", "", 0.08, 0.3, 0.02, 0.16),
    slider("items", "条目数量", "Row count", "", 4, 8, 1, 6),
  ],
  stacks: interactionStacks("ScrollVelocitySkew", "scroll-velocity-skew", {
    zh: "滚动面板可聚焦，方向键与 PageDown 可滚动，Home 与 End 到首尾，键盘滚动同样触发倾斜后回正。滚回顶部或底部后倾斜归零，快速反向滚动时从当前角度平滑转向，不突跳。",
    en: "Make the panel focusable, support arrow keys, PageDown, Home, and End, and let keyboard scrolling trigger the same tilt and settle. At either end tilt reaches zero, and reversing direction turns smoothly from the current angle without a jump.",
  }),
  sourcePath: "components/effects/ScrollVelocitySkew.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在面板中快速上下滚动，条目随滚动方向轻微倾斜，速度越快角度越接近 maxSkew，停止滚动后在阻尼作用下回正。",
      "滚回顶部或底部后倾斜归零，快速反向滚动时从当前角度平滑转向，不突跳。",
      "滚动面板可聚焦，方向键与 PageDown 可滚动，Home 与 End 到首尾，键盘滚动同样触发倾斜后回正。",
      "把 maxSkew 设为 8°、items 设为 8 时行内容不超出舞台裁切，停止滚动 1s 内角度回到 0，减少动态效果时保持不倾斜。",
      "在面板中快速上下滚动后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，条目随滚动方向轻微倾斜，速度越快角度越接近 maxSkew，停止滚动后在阻尼作用下回正。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Scroll quickly up and down inside the panel: rows tilt with scroll direction, approaching maxSkew at higher speed, then level out under damping after scrolling stops.",
      "At either end tilt reaches zero, and reversing direction turns smoothly from the current angle without a jump.",
      "Make the panel focusable, support arrow keys, PageDown, Home, and End, and let keyboard scrolling trigger the same tilt and settle.",
      "At 8 degrees and eight rows, content stays inside the stage clip, tilt returns to zero within one second of stopping, and reduced motion keeps rows level.",
      "Repeat the action quickly after scroll quickly up and down inside the panel. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and rows tilt with scroll direction, approaching maxSkew at higher speed, then level out under damping after scrolling stops.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
