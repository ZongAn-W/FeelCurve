import { componentPrompt } from "../shared/component-prompt";
import { drawCheckboxSpec } from "./spec";

export const buildDrawCheckboxPrompt = componentPrompt(drawCheckboxSpec, {
  geometry: {
    zh: "方框边长 size，圆角 8px，勾号路径在约 18×14px 区域内以 3px 圆头描边绘制，勾选时方框先放大约 bounce 倍再回到 1。",
    en: "Use a square of size with 8px corners. Draw a 3px round check within about 18×14px, and on check scale the box to bounce before returning to 1.",
  },
  behavior: [
    {
      zh: "动画进行中连续点按，以最后一次状态为准，不出现半截勾号或重复计时器。",
      en: "Tapping again mid-animation follows the latest state without a half check or duplicate timers.",
    },
    {
      zh: "方框可聚焦并支持空格切换，使用 checkbox 语义与 aria-checked，焦点环留在方框外。",
      en: "Make the box focusable with Space toggling it, use checkbox semantics and aria-checked, and keep the focus ring outside the box.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不依赖图标字体，也不在每次渲染时重新计算路径长度。示例只维护一个本地勾选状态，不提交表单。",
    en: "The demo needs no icon font and does not recompute path length on every render. The demo keeps one local checked state and submits no form.",
  },
});
