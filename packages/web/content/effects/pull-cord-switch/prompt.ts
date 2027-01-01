import { componentPrompt } from "../shared/component-prompt";
import { pullCordSwitchSpec } from "./spec";
export const buildPullCordSwitchPrompt = componentPrompt(pullCordSwitchSpec, {
  geometry: {
    zh: "灯罩用深绿色，边缘用黄铜色。开灯时灯泡和下方暖光一起亮起。按下时记录起点，将纵向位移除以预览缩放比例，限制在 0–70px。横向位移限制在 ±48px，固定顶端，用二次贝塞尔曲线连接把手。达到阈值时把手亮起，松手后绳端在两倍 duration 内摆回原位。松手时位移大于等于 threshold 才翻转灯光。",
    en: "Use a dark green shade with a brass rim. Light the bulb and the warm beam below it together. Record the press origin. Divide vertical travel by the preview scale and clamp to 0–70px. Limit sideways travel to ±48px. Fix the top of the cord and draw a quadratic curve to the handle. Highlight the handle at the threshold. Let the cord settle over twice the duration on release. Toggle only when the final displacement reaches threshold.",
  },
  behavior: [
    {
      zh: "按 Enter 或空格切换，按住 Enter 只切换一次。aria-checked 对应亮灭。",
      en: "Enter or Space toggles the lamp. Holding Enter toggles it once. Match aria-checked to the light.",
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
