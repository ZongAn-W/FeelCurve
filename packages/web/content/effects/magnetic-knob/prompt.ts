import { componentPrompt } from "../shared/component-prompt";
import { magneticKnobSpec } from "./spec";

export const buildMagneticKnobPrompt = componentPrompt(magneticKnobSpec, {
  geometry: {
    zh: "0 到 12 档均分 arc 度，正上方为 0°。相对圆心取 atan2(dx, -dy) 转为角度，相邻角度差归一到 [-180°, 180°)，累加后限制在 ±arc/2。",
    en: "Space levels 0 through 12 evenly across arc degrees. Measure atan2(dx, -dy) from the center in degrees with zero at the top. Wrap each delta to [-180°, 180°) and clamp the accumulated angle to ±arc/2.",
  },
  behavior: [
    {
      zh: "仅在旋钮上捕获主指针。用 round((角度 / arc + 0.5) × 12) 预览，松手用 snapMs 毫秒吸附。用 role=slider、aria-valuenow 和上下限描述档位。",
      en: "Capture the primary pointer on the dial only. Preview round((angle / arc + 0.5) × 12) and snap over snapMs milliseconds on release. Use role=slider, aria-valuenow, and both limits.",
    },
  ],
  avoid: {
    zh: "不要把跨过 ±180° 的角度差当成转了一整圈。",
    en: "Never treat crossing ±180° as a full turn.",
  },
});
