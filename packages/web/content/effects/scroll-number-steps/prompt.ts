import { componentPrompt } from "../shared/component-prompt";
import { scrollNumberStepsSpec } from "./spec";

export const buildScrollNumberStepsPrompt = componentPrompt(scrollNumberStepsSpec, {
  geometry: {
    zh: "面板约 320×180px，数字栏宽 78px 固定在左侧，右侧为可滚动的 steps 段，每段内容高 96px，阈值按每段高度的 threshold 百分比判定当前序号。",
    en: "Use a 320×180px panel with a fixed 78px number column. The right side scrolls through steps sections 96px tall each, switching at threshold percent of a section's height.",
  },
  behavior: [
    {
      zh: "向上滚回上一段时数字反向切换，快速来回滚动以当前段落为准，不跳过或重复切换。",
      en: "Scrolling back swaps in reverse, and rapid back-and-forth settles on the current section without skipped or repeated changes.",
    },
    {
      zh: "右侧滚动区可聚焦，PageDown 与 PageUp 逐步滚动，左侧序号变化通过 aria-current 标注当前步骤，并在状态区播报新增序号。",
      en: "Make the right scroller focusable, scroll by section with PageDown and PageUp, mark the active step with aria-current, and announce number changes through a status region.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不监听整页滚动，也不在数字切换时替换右侧已渲染的说明段。示例在窄面板里只保留数字和短标题，不展示长段落。",
    en: "The demo listens to its panel only and never replaces rendered sections when the number changes. The demo keeps only a number and short heading in its compact panel, with no long paragraphs.",
  },
});
