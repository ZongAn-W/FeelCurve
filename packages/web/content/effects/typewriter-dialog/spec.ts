import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const typewriterDialogSpec: EffectSpec = {
  slug: "typewriter-dialog",
  status: "live",
  category: "text",
  name: {
  zh: "打字机对话",
  en: "Typewriter Dialog",
},
  tagline: {
  zh: "点按对话气泡先退格清空，再逐字打出下一句并保留闪烁光标",
  en: "Press the dialog bubble to erase the current line and type the next one beside a blinking caret",
},
  stageHint: {
  zh: "点按对话气泡",
  en: "Press the dialog bubble",
},
  description: {
  zh: "用于首页口号和客服示例。句子按队列轮换，点按时若正在打字就立刻写完整句，若已写完则进入下一句的退格和重打，减少动态效果时直接切句。",
  en: "For home page slogans and support examples. Phrases rotate in a queue. Pressing while typing completes the current phrase. Pressing after that erases and types the next one. Reduced motion switches phrases immediately.",
},
  tags: ["text", "typewriter", "caret", "dialog"],
  params: [
    slider("typeMs", "单字时长", "Type speed", "ms", 40, 120, 10, 70),
    slider("deleteMs", "退格时长", "Delete speed", "ms", 20, 70, 10, 40),
    slider("holdMs", "句间停顿", "Phrase pause", "ms", 600, 2000, 100, 1200),
  ],
  stacks: interactionStacks("TypewriterDialog", "typewriter-dialog", {
    zh: "气泡区域可聚焦，Enter 与空格触发下一步，闪烁光标标记 aria-hidden，状态区朗读完整句子。连续快速点按时只排队下一句，不在同一帧重复启动多个计时器，组件卸载时清空计时器。",
    en: "Make the bubble focusable, trigger with Enter and Space, mark the caret aria-hidden, and announce the full sentence through a status region. Rapid presses queue only one next phrase, never start duplicate timers in one frame, and clear timers on unmount.",
  }),
  sourcePath: "components/effects/TypewriterDialog.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按对话气泡，正在打字时点按立即显示完整句子；已显示完整句时点按先逐字退格，停顿后在 typeMs 内逐字打出下一句。",
      "连续快速点按时只排队下一句，不在同一帧重复启动多个计时器，组件卸载时清空计时器。",
      "气泡区域可聚焦，Enter 与空格触发下一步，闪烁光标标记 aria-hidden，状态区朗读完整句子。",
      "把 holdMs 设为 2000ms、typeMs 设为 120ms 时气泡不换行，最长句子不超出舞台，减少动态效果时直接显示整句。",
      "点按对话气泡后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，正在打字时点按立即显示完整句子；已显示完整句时点按先逐字退格，停顿后在 typeMs 内逐字打出下一句。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the dialog bubble: A press while typing completes the sentence. From a full sentence, a press erases it, pauses, then types the next sentence within typeMs per character.",
      "Rapid presses queue only one next phrase, never start duplicate timers in one frame, and clear timers on unmount.",
      "Make the bubble focusable, trigger with Enter and Space, mark the caret aria-hidden, and announce the full sentence through a status region.",
      "At a 2000ms pause and 120ms per character, the bubble keeps one line, the longest phrase fits, and reduced motion shows the whole sentence.",
      "Repeat the action quickly after press the dialog bubble. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and A press while typing completes the sentence. From a full sentence, a press erases it, pauses, then types the next sentence within typeMs per character.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
