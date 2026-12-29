import { componentPrompt } from "../shared/component-prompt";
import { pullCordSwitchSpec } from "./spec";
export const buildPullCordSwitchPrompt = componentPrompt(pullCordSwitchSpec, {
  geometry: {
    zh: "按下时记录起点，绳长增加 clamp(clientY − startY, 0, 70) 像素。松手时位移大于等于 threshold 才翻转灯光。",
    en: "Record the press origin. Extend by clamp(clientY − startY, 0, 70) pixels. Toggle only when the final displacement reaches threshold.",
  },
  behavior: [
    {
      zh: "开关可用 Enter 或空格切换，aria-checked 对应亮灭。",
      en: "Enter or Space toggles the switch. Match aria-checked to the light.",
    },
    {
      zh: "拖回阈值内、失焦或 Escape 时收绳，不切换。忽略松手后的合成点击。",
      en: "Retract without toggling on retreat, blur, or Escape. Ignore the pointer click after release.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: { zh: "只在拉绳把手上接管纵向触摸。", en: "Capture vertical touches only on the handle." },
});
