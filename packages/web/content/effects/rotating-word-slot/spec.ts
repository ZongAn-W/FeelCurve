import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const rotatingWordSlotSpec: EffectSpec = {
  slug: "rotating-word-slot",
  status: "live",
  category: "text",
  name: {
  zh: "轮换词槽",
  en: "Rotating Word Slot",
},
  tagline: {
  zh: "词槽按固定间隔向上滑出旧词并滑入新词，悬停或点按可暂停轮换",
  en: "A fixed-height slot slides out the old word and slides in the next, and hovering or pressing pauses the cycle",
},
  stageHint: {
  zh: "等待自动轮换，或点按词槽暂停",
  en: "Wait for the automatic cycle or press the slot to pause",
},
  description: {
  zh: "用于标题中的动词轮换。词槽高度固定，当前词与下一词在同一轨道上错位排列，暂停时计时器停止，恢复时从当前词继续并重新计数。",
  en: "For rotating verbs in a headline. The slot height is fixed, and current and next words sit offset on one track. Pausing stops the timer. Resuming continues from the current word with a fresh interval.",
},
  tags: ["text", "rotate", "word", "carousel"],
  params: [
    slider("holdMs", "停留时长", "Hold time", "ms", 1200, 3000, 200, 1800),
    slider("slideMs", "滑动时长", "Slide duration", "ms", 200, 600, 40, 360),
    slider("count", "词条数量", "Word count", "", 2, 4, 1, 3),
  ],
  stacks: interactionStacks("RotatingWordSlot", "rotating-word-slot", {
    zh: "词槽可聚焦，按 Enter 或空格切换暂停，aria-live=polite 在当前词变化后朗读一次，不让读屏读到隐藏词。快速连续点按只切换一次暂停状态，组件卸载或页面隐藏时清除计时器，回到页面后不补播遗漏轮次。",
    en: "Focus the slot, toggle with Enter and Space, announce each new word once through aria-live=polite, and hide offscreen words from screen readers. Rapid presses toggle once per press, timers clear on unmount or when the page hides, and missed rounds are not replayed on return.",
  }),
  sourcePath: "components/effects/RotatingWordSlot.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "等待自动轮换，或点按词槽暂停，旧词在 slideMs 内向上滑出、新词从下方滑入，随后停留 holdMs；点按后轮换停住，再点按从当前词恢复。",
      "快速连续点按只切换一次暂停状态，组件卸载或页面隐藏时清除计时器，回到页面后不补播遗漏轮次。",
      "词槽可聚焦，按 Enter 或空格切换暂停，aria-live=polite 在当前词变化后朗读一次，不让读屏读到隐藏词。",
      "把 holdMs 设为 3000ms、slideMs 设为 600ms、count 设为 4 时，词槽高度不变，最长词在窄舞台不换行，减少动态效果时直接切换。",
      "等待自动轮换，或点按词槽暂停后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，旧词在 slideMs 内向上滑出、新词从下方滑入，随后停留 holdMs；点按后轮换停住，再点按从当前词恢复。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Wait for the automatic cycle or press the slot to pause: the old word exits upward and the next enters from below within slideMs, then holds for holdMs. A press pauses, and another resumes from the current word.",
      "Rapid presses toggle once per press, timers clear on unmount or when the page hides, and missed rounds are not replayed on return.",
      "Focus the slot, toggle with Enter and Space, announce each new word once through aria-live=polite, and hide offscreen words from screen readers.",
      "At a 3000ms hold, 600ms slide, and four words, slot height stays fixed, the longest word fits without wrapping, and reduced motion switches immediately.",
      "Repeat the action quickly after wait for the automatic cycle or press the slot to pause. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the old word exits upward and the next enters from below within slideMs, then holds for holdMs. A press pauses, and another resumes from the current word.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
