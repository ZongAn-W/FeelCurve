import { componentPrompt } from "../shared/component-prompt";
import { slideToConfirmSpec } from "./spec";

export const buildSlideToConfirmPrompt = componentPrompt(slideToConfirmSpec, {
  geometry: {
    zh: "轨道宽度占舞台，高为 height，手柄直径等于轨道高度减 8px，可移动行程为轨道宽度减手柄直径，阈值按行程百分比计算。",
    en: "Fill the stage width with a track height high. The knob is height minus 8px wide, and its travel is track width minus knob width. Apply distance to that travel.",
  },
  behavior: [
    {
      zh: "未到阈值就松手，或拖动中按 Escape、触发 pointercancel 时，手柄在 springMs 内回弹到左端且不确认。",
      en: "Releasing before the threshold, pressing Escape, or a pointercancel returns the knob to the left within springMs without confirming.",
    },
    {
      zh: "聚焦手柄后按 End 或右方向键可完成确认，按 Home 复位，aria-valuenow 同步位置。",
      en: "Focus the knob and press End or Right to confirm, Home to reset, keeping aria-valuenow in sync.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不把确认绑定到单击，也不允许一次手势重复提交。示例确认后只切换本地状态，不执行真实付款或删除。",
    en: "Do not confirm on a plain click or allow one gesture to submit twice. The demo switches local state only and performs no real payment or deletion.",
  },
});
