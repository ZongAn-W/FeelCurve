import { componentPrompt } from "../shared/component-prompt";
import { dragStepperSpec } from "./spec";

export const buildDragStepperPrompt = componentPrompt(dragStepperSpec, {
  geometry: {
    zh: "在加减按钮之间放一条水平刻度轨道，中央是固定宽度的蓝色数字把手。用 dx = clientX - 起点计算位移。|dx| ≥ distance 时预览 clamp(value + sign(dx) × step, 0, 99)，否则显示原值。能改数时把手变绿。用两层明度区分轨道与外壳，保留刻度和抓取纹理。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Place a fixed-width blue number handle on a horizontal scale between minus and plus buttons. Let dx = clientX minus the starting x. When |dx| ≥ distance, preview clamp(value + sign(dx) × step, 0, 99). Otherwise show the current count. Turn the handle green when the count would change. Separate the track from its base with two tones and preserve ticks and grip marks. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "捕获一个主指针，保留 touch-action: pan-y。在 pointerup 用最终位置重新计算并确认一次。取消时只复位，清除捕获状态后用 returnMs 毫秒回中，减少动态效果时跳过过渡。",
      en: "Capture one primary pointer with touch-action: pan-y. Recompute from the final pointerup position and commit once. Cancel without committing. Clear capture state and return over returnMs milliseconds, or immediately for reduced motion.",
    },
    {
      zh: "用原生加减按钮和带 aria-valuenow、aria-valuemin、aria-valuemax 的 spinbutton。方向键调整一步，Home 和 End 跳到两端，辅助技术只播报已确认的数量。",
      en: "Use native buttons and a spinbutton with aria-valuenow, aria-valuemin, and aria-valuemax. Arrow keys change one step. Home and End jump to the limits. Announce only committed counts.",
    },
  ],
  avoid: {
    zh: "不要累加移动事件，也不要在回中动画结束时再次改数。",
    en: "Never accumulate move events or change the count again when the return animation ends.",
  },
});
