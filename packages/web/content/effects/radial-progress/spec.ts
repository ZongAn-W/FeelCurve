import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const radialProgressSpec: EffectSpec = {
  slug: "radial-progress",
  status: "live",
  category: "layout",
  name: {
  zh: "环形进度",
  en: "Radial Progress",
},
  tagline: {
  zh: "点按进度环推进一格，弧线沿圆周平滑增长，圆心数字同步更新",
  en: "Tap the ring to advance a step as the arc grows smoothly and the center number follows",
},
  stageHint: {
  zh: "反复点按圆环",
  en: "Tap the ring repeatedly",
},
  description: {
  zh: "适合完成度和单步指标。圆弧从顶部顺时针增长，超过上限后保持满环并停止计时，数字始终水平放在圆心。",
  en: "For completion and single-step metrics. The arc grows clockwise from the top. At the cap it stays full and timers stop, with the number always level in the center.",
},
  tags: ["progress", "ring", "circular", "svg"],
  params: [
    slider("size", "圆环直径", "Ring diameter", "px", 72, 112, 8, 88),
    slider("stroke", "描边宽度", "Stroke width", "px", 4, 12, 2, 8),
    slider("tickMs", "推进时长", "Step duration", "ms", 240, 800, 20, 480),
  ],
  stacks: interactionStacks("RadialProgress", "radial-progress", {
    zh: "圆环可聚焦，左右方向键各调整 10%，Home 归零，End 到 100%，aria-valuenow 实时更新。连续快速点按合并到最新目标，超过 100% 后停止增加，组件卸载时取消计时器。",
    en: "Make the ring focusable, adjust by 10% with either arrow key, jump with Home and End, and keep aria-valuenow current. Rapid taps merge into the latest target, progress stops at 100%, and timers are cleared on unmount.",
  }),
  sourcePath: "components/effects/RadialProgress.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "反复点按圆环，每次点按增加 25%，弧线在 tickMs 内平滑伸长，圆心百分比同步更新。",
      "连续快速点按合并到最新目标，超过 100% 后停止增加，组件卸载时取消计时器。",
      "圆环可聚焦，左右方向键各调整 10%，Home 归零，End 到 100%，aria-valuenow 实时更新。",
      "把 size 设为 112px、stroke 设为 12px 时数字不被描边遮挡，100% 满环无缺口。",
      "反复点按圆环后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，每次点按增加 25%，弧线在 tickMs 内平滑伸长，圆心百分比同步更新。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Tap the ring repeatedly: each tap adds 25%, the arc grows within tickMs, and the center percentage updates.",
      "Rapid taps merge into the latest target, progress stops at 100%, and timers are cleared on unmount.",
      "Make the ring focusable, adjust by 10% with either arrow key, jump with Home and End, and keep aria-valuenow current.",
      "At 112px and 12px stroke, the number clears the ring and a full circle has no gap.",
      "Repeat the action quickly after tap the ring repeatedly. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and each tap adds 25%, the arc grows within tickMs, and the center percentage updates.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
