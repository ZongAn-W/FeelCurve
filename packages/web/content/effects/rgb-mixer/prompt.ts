import { componentPrompt } from "../shared/component-prompt";
import { rgbMixerSpec } from "./spec";
export const buildRgbMixerPrompt = componentPrompt(rgbMixerSpec, {
  geometry: {
    zh: "红绿蓝各用一个 0–255 的原生范围输入。每个数值转为两位大写十六进制，按 RGB 顺序拼接，色块渐变到目标色。",
    en: "Use three native ranges from 0 to 255. Pad uppercase hex pairs, join in RGB order, and fade the swatch to the target.",
  },
  behavior: [
    {
      zh: "方向键按 step 调整当前通道，Home 和 End 到两端。",
      en: "Use step for arrow keys. Home and End reach both limits.",
    },
    {
      zh: "拖动精确到 1，键盘越界时截断，其他两个通道保持原值。",
      en: "Drag in units of one. Clamp keyboard input and preserve the other channels.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "这里只混合不透明颜色，不能调透明度。",
    en: "This mixer handles opaque colors only.",
  },
});
