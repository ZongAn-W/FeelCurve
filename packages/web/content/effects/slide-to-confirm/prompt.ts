import { componentPrompt } from "../shared/component-prompt";
import { slideToConfirmSpec } from "./spec";

export const buildSlideToConfirmPrompt = componentPrompt(slideToConfirmSpec, {
  geometry: {
    zh: "轨道高度为 height，手柄直径为 height 减 8px，两端各留 4px。有效行程为轨道宽度减 height。锁环跟手柄同步，达到 distance 百分比只提示松手，按松手位置确认，拉回则取消。",
    en: "Set the track height to height and the knob diameter to height minus 8px. Inset both ends by 4px. Travel equals track width minus height. Sync the lock ring with the knob. Show a release cue at distance percent and commit only if still past the threshold on release.",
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
      zh: "减少动态效果时关闭回弹和开锁过渡，保留位置与确认提示。",
      en: "With reduced motion, skip snap and unlock animations but preserve position and confirmation.",
    },
  ],
  avoid: {
    zh: "示例不把确认绑定到单击，也不允许一次手势重复提交。示例确认后只切换本地状态，不执行真实付款或删除。",
    en: "Do not confirm on a plain click or allow one gesture to submit twice. The demo switches local state only and performs no real payment or deletion.",
  },
});
