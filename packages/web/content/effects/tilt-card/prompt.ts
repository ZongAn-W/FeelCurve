import { componentPrompt } from "../shared/component-prompt";
import { tiltCardSpec } from "./spec";

export const buildTiltCardPrompt = componentPrompt(tiltCardSpec, {
  geometry: {
    zh: "在不旋转的外框上计算 u = clamp(2x / width − 1, −1, 1)，v 同理。两轴用质量为 1 的弹簧跟随 u、v，按配置的 stiffness 和 damping 求解。把结果限制在 [−1, 1]，再映射为 rotateY = u × angle，rotateX = −v × angle。",
    en: "Measure u = clamp(2x / width − 1, −1, 1) on the fixed wrapper and compute v the same way. Track each with a unit-mass spring using stiffness and damping. Clamp the outputs to [−1, 1], then use rotateY = u × angle and rotateX = −v × angle.",
  },
  behavior: [
    {
      zh: "外框设置 perspective，内部卡面用 preserve-3d。前景使用 translateZ(depth) scale(1 − depth / perspective)，静止时与背景对齐。",
      en: "Apply perspective to the wrapper and preserve-3d to the face. Use translateZ(depth) scale(1 − depth / perspective) to align the foreground at rest.",
    },
    {
      zh: "卡面可聚焦且有可读名称。方向键对应四个边缘，松键、离开、失焦或 pointercancel 时回正。用 pan-y 保留纵向滚动。减少动态效果时禁用旋转。",
      en: "Give the card a focus target and an accessible name. Map arrows to edges. Reset on keyup, leave, blur, or pointercancel. Keep pan-y and disable rotation for reduced motion.",
    },
  ],
  avoid: {
    zh: "不要从旋转后的卡面读取坐标，也不要在 preserve-3d 的卡面上裁切子层。",
    en: "Never measure the rotating face or clip children on the preserve-3d layer.",
  },
});
