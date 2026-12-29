import { componentPrompt } from "../shared/component-prompt";
import { movingBorderButtonSpec } from "./spec";

export const buildMovingBorderButtonPrompt = componentPrompt(movingBorderButtonSpec, {
  geometry: {
    zh: "按钮占舞台宽度，圆角为 corner，边框厚度为 thickness，内层比外层小两个 thickness 并遮住中心。",
    en: "The button spans the stage with corner radius and a thickness border. Inset the inner panel by thickness on every side so it covers the center.",
  },
  behavior: [
    {
      zh: "页面切到后台时暂停绕行，返回后从暂停角度继续。",
      en: "Pause the orbit while the page is hidden and resume from the same angle.",
    },
    {
      zh: "按 Tab 聚焦后光束从焦点环外侧经过，按 Enter 可触发按钮。",
      en: "Tab focus shows the beam outside the focus ring and Enter activates the button.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不让渐变溢出圆角，也不在减少动态效果时继续绕行。示例只演示视觉状态，不提交表单。",
    en: "Never let the gradient spill past the rounded corners, and stop orbiting for reduced motion. The demo shows the visual state and submits no form.",
  },
});
