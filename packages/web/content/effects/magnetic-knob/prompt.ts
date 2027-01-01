import { componentPrompt } from "../shared/component-prompt";
import { magneticKnobSpec } from "./spec";

export const buildMagneticKnobPrompt = componentPrompt(magneticKnobSpec, {
  geometry: {
    zh: "把 0 至 12 档均分在 arc 度内，用 atan2(dx, -dy) 计算角度。累加相邻指针的最短角差，限制在 ±arc/2。指针连续跟手，刻度、数字和底部 12 段指示灯同步预览最近一档。",
    en: "Space levels 0 through 12 across arc degrees. Use atan2(dx, -dy), accumulate the shortest angular change, and clamp to ±arc/2. Track the pointer continuously and preview the nearest level on the ticks, number, and 12 lights.",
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
