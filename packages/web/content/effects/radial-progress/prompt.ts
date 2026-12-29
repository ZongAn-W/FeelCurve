import { componentPrompt } from "../shared/component-prompt";
import { radialProgressSpec } from "./spec";

export const buildRadialProgressPrompt = componentPrompt(radialProgressSpec, {
  geometry: {
    zh: "圆环直径 size，描边 stroke，半径取直径减描边后的一半，弧长按百分比映射，起点在 12 点方向，数字位于圆心且不随弧线旋转。",
    en: "Use a ring of size with stroke width. Its radius is half of size minus stroke. Map progress onto the circumference clockwise from 12 o'clock, keeping the number level at the center.",
  },
  behavior: [
    {
      zh: "连续快速点按合并到最新目标，超过 100% 后停止增加，组件卸载时取消计时器。",
      en: "Rapid taps merge into the latest target, progress stops at 100%, and timers are cleared on unmount.",
    },
    {
      zh: "圆环可聚焦，左右方向键各调整 10%，Home 归零，End 到 100%，aria-valuenow 实时更新。",
      en: "Make the ring focusable, adjust by 10% with either arrow key, jump with Home and End, and keep aria-valuenow current.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不每帧读取布局，也不在满环后继续增加数值。示例只维护百分比，不表示真实任务进度。",
    en: "The demo does not measure layout each frame and stops adding value at full progress. The demo keeps a percentage only and reflects no real task state.",
  },
});
