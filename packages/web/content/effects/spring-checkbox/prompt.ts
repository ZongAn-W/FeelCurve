import { componentPrompt } from "../shared/component-prompt";
import { springCheckboxSpec } from "./spec";
export const buildSpringCheckboxPrompt = componentPrompt(springCheckboxSpec, {
  geometry: {
    zh: "每行独立存储选中状态，勾选时缩放到 1 − shrink/100，再到 1.08 后复位。SVG 对勾路径从 0 绘到 1。",
    en: "Track rows independently. Scale to 1 − shrink/100, then 1.08, then 1. Draw the SVG check from path length 0 to 1.",
  },
  behavior: [
    {
      zh: "按空格切换当前复选框，aria-checked 与划线状态一致。",
      en: "Space toggles the focused checkbox. Match aria-checked to the strikethrough.",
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
