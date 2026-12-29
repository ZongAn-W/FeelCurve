import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const reorderListSpec: EffectSpec = {
  slug: "reorder-list",
  status: "live",
  category: "layout",
  name: {
  zh: "列表拖拽排序",
  en: "Drag to Reorder List",
},
  tagline: {
  zh: "拖动条目把手，其余条目让位，松手后保持新顺序",
  en: "Drag a row handle to make room and release to keep the new order",
},
  stageHint: {
  zh: "拖动任意行的把手经过相邻行",
  en: "Drag a row handle across a neighboring row",
},
  description: {
  zh: "用于播放队列、待办清单和字段排序。拖动时抬起一行，经过的位置交换顺序，取消拖动则恢复原排列。",
  en: "For queues, checklists, and field ordering. The active row lifts, other rows shift, and canceling restores the original order.",
},
  tags: ["list", "drag", "reorder", "sort"],
  params: [
    slider("itemCount", "条目数量", "Item count", "", 3, 6, 1, 4),
    slider("gap", "条目间距", "Row gap", "px", 2, 16, 2, 8),
    slider("returnMs", "回位时长", "Return duration", "ms", 100, 600, 20, 240),
  ],
  stacks: interactionStacks("ReorderList", "reorder-list", {
    zh: "聚焦把手后用上下方向键移动一行，并在完成时播报新位置。拖动中按 Escape 或触发 pointercancel 时，所有行恢复原顺序。",
    en: "Focus a handle and use the up and down arrow keys to move a row, announcing the new position. Escape or pointercancel during a drag restores every row to its starting order.",
  }),
  sourcePath: "components/effects/ReorderList.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "拖动任意行的把手经过相邻行，被拖行抬起，其余行让位并在松手后保持新顺序。",
      "拖动中按 Escape 或触发 pointercancel 时，所有行恢复原顺序。",
      "聚焦把手后用上下方向键移动一行，并在完成时播报新位置。",
      "把条目数量设为上限并反复取消拖动，行高和间距保持不变。",
      "拖动任意行的把手经过相邻行后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，被拖行抬起，其余行让位并在松手后保持新顺序。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag a row handle across a neighboring row: the dragged row lifts, other rows make room, and the new order remains after release.",
      "Escape or pointercancel during a drag restores every row to its starting order.",
      "Focus a handle and use the up and down arrow keys to move a row, announcing the new position.",
      "At the maximum item count, repeated canceled drags keep row heights and gaps unchanged.",
      "Repeat the action quickly after drag a row handle across a neighboring row. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the dragged row lifts, other rows make room, and the new order remains after release.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
