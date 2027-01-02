import { componentPrompt } from "../shared/component-prompt";
import { springCheckboxSpec } from "./spec";
export const buildSpringCheckboxPrompt = componentPrompt(springCheckboxSpec, {
  geometry: {
    zh: "用内凹底色表现空方框，勾选后方框和进度段同步变成青绿色，整行底色淡入。完成数旁的进度条按任务总数分段，依次填满与完成数相同的段数。每行独立存储选中状态，勾选时缩放到 1 − shrink/100，再到 1.08 后复位。SVG 对勾路径从 0 绘到 1。",
    en: "Use recessed fills for empty boxes. On check, tint the row and fill the box and progress segment in teal. Show one progress segment per task beside the count and fill as many segments as there are completed tasks. Track rows independently. Scale to 1 − shrink/100, then 1.08, then 1. Draw the SVG check from path length 0 to 1.",
  },
  behavior: [
    {
      zh: "空格或 Enter 切换当前行，按住 Enter 只切换一次。勾选时划线从左向右展开，取消时收回，aria-checked 同步更新。",
      en: "Space or Enter toggles the focused row. Holding Enter toggles it once. Draw the line from left to right on check and retract it on uncheck. Keep aria-checked in sync.",
    },
    {
      zh: "取消勾选后移除划线，完成数按已选行数重新计算。",
      en: "Remove the line on uncheck and recompute the count from checked rows.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: { zh: "动态排序时应按任务 ID 保存状态。", en: "Use stable task IDs when rows can move." },
});
