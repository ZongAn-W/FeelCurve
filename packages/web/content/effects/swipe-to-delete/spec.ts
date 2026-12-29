import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const swipeToDeleteSpec: EffectSpec = {
  slug: "swipe-to-delete",
  status: "live",
  category: "pointer",
  name: {
  zh: "左滑删除行",
  en: "Swipe to Delete Row",
},
  tagline: {
  zh: "向左拖出删除按钮，超过阈值松手确认，未到阈值自动回弹",
  en: "Drag left to expose delete. Past the threshold it stays open. Before it, the row springs back",
},
  stageHint: {
  zh: "向左拖动任意一行超过 threshold 后松手",
  en: "Drag a row left past threshold and release",
},
  description: {
  zh: "适合收件箱和清单。操作区固定在行尾，行内容跟随指针位移，打开一行时会收回其他行，删除后列表其余项平滑上移。",
  en: "For inboxes and checklists. The action area stays at the row's end while the content tracks the pointer. Opening one row closes others, and deleting slides later rows up.",
},
  tags: ["swipe", "delete", "row", "gesture"],
  params: [
    slider("threshold", "确认阈值", "Confirm threshold", "%", 40, 80, 5, 60),
    slider("height", "行高度", "Row height", "px", 48, 72, 4, 56),
    slider("snapMs", "回弹时长", "Return duration", "ms", 160, 420, 20, 280),
  ],
  stacks: interactionStacks("SwipeToDelete", "swipe-to-delete", {
    zh: "每行提供可见的删除按钮，Tab 可聚焦，按 Enter 或空格删除，焦点移到下一行或列表末尾。未到阈值就松手，或拖动中按 Escape 与触发 pointercancel 时，行在 snapMs 内回到原位且不删除。",
    en: "Give each row a visible delete button reachable by Tab, delete with Enter or Space, and move focus to the next row or list end. Releasing early, Escape, or pointercancel returns the row within snapMs without deleting.",
  }),
  sourcePath: "components/effects/SwipeToDelete.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "向左拖动任意一行超过 threshold 后松手，行内容停靠到操作区，删除按钮可点按，点按后该行收起并从列表移除。",
      "未到阈值就松手，或拖动中按 Escape 与触发 pointercancel 时，行在 snapMs 内回到原位且不删除。",
      "每行提供可见的删除按钮，Tab 可聚焦，按 Enter 或空格删除，焦点移到下一行或列表末尾。",
      "把 threshold 设为 80%、height 设为 72px 时，未过阈值不删除，行与按钮在窄舞台内不溢出。",
      "向左拖动任意一行超过 threshold 后松手后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，行内容停靠到操作区，删除按钮可点按，点按后该行收起并从列表移除。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag a row left past threshold and release: the row rests open, the delete button becomes pressable, and pressing it collapses and removes the row.",
      "Releasing early, Escape, or pointercancel returns the row within snapMs without deleting.",
      "Give each row a visible delete button reachable by Tab, delete with Enter or Space, and move focus to the next row or list end.",
      "At 80% threshold and 72px rows, early release does not delete and the row plus button fit the compact stage.",
      "Repeat the action quickly after drag a row left past threshold and release. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the row rests open, the delete button becomes pressable, and pressing it collapses and removes the row.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
