import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const scrollNumberStepsSpec: EffectSpec = {
  slug: "scroll-number-steps",
  status: "live",
  category: "scroll",
  name: {
  zh: "滚动数字步骤",
  en: "Scroll-Linked Numbered Steps",
},
  tagline: {
  zh: "滚动经过说明段时，侧边大数字在段落交界处翻到下一个序号",
  en: "Scroll through explanatory sections and a large side number rolls to the next index at each boundary",
},
  stageHint: {
  zh: "在右侧说明区向下滚动经过第一段阈值",
  en: "Scroll the right side past the first section's threshold",
},
  description: {
  zh: "用于流程介绍和特性说明。数字栏固定在面板一侧，每个说明段对应一个序号，滚动进度越过阈值时旧数字移出新数字进入，段落文本保持可滚动。",
  en: "For process intros and feature notes. A number column stays fixed beside scrollable sections. Crossing a section threshold swaps the old number for the next, and the text keeps scrolling.",
},
  tags: ["scroll", "steps", "numbers", "sticky"],
  params: [
    slider("steps", "步骤数量", "Step count", "", 3, 5, 1, 3),
    slider("threshold", "切换阈值", "Switch threshold", "%", 30, 70, 5, 50),
    slider("transition", "翻字时长", "Roll duration", "ms", 160, 480, 20, 280),
  ],
  stacks: interactionStacks("ScrollNumberSteps", "scroll-number-steps", {
    zh: "右侧滚动区可聚焦，PageDown 与 PageUp 逐步滚动，左侧序号变化通过 aria-current 标注当前步骤，并在状态区播报新增序号。向上滚回上一段时数字反向切换，快速来回滚动以当前段落为准，不跳过或重复切换。",
    en: "Make the right scroller focusable, scroll by section with PageDown and PageUp, mark the active step with aria-current, and announce number changes through a status region. Scrolling back swaps in reverse, and rapid back-and-forth settles on the current section without skipped or repeated changes.",
  }),
  sourcePath: "components/effects/ScrollNumberSteps.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在右侧说明区向下滚动经过第一段阈值，左侧大数字在 transition 内向上滑出并换成下一个序号，右侧当前段落标题同步高亮。",
      "向上滚回上一段时数字反向切换，快速来回滚动以当前段落为准，不跳过或重复切换。",
      "右侧滚动区可聚焦，PageDown 与 PageUp 逐步滚动，左侧序号变化通过 aria-current 标注当前步骤，并在状态区播报新增序号。",
      "把 steps 设为 5、threshold 设为 70% 时数字栏始终固定在面板内，最后一段到底显示第五个序号，减少动态效果时序号直接替换。",
      "在右侧说明区向下滚动经过第一段阈值后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，左侧大数字在 transition 内向上滑出并换成下一个序号，右侧当前段落标题同步高亮。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Scroll the right side past the first section's threshold: the large number exits upward and changes within transition while the current heading highlights.",
      "Scrolling back swaps in reverse, and rapid back-and-forth settles on the current section without skipped or repeated changes.",
      "Make the right scroller focusable, scroll by section with PageDown and PageUp, mark the active step with aria-current, and announce number changes through a status region.",
      "At five steps and a 70% threshold, the number column stays fixed, the last section shows the fifth number, and reduced motion swaps numbers instantly.",
      "Repeat the action quickly after scroll the right side past the first section's threshold. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the large number exits upward and changes within transition while the current heading highlights.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
