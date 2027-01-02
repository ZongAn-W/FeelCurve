import { componentPrompt } from "../shared/component-prompt";
import { rgbMixerSpec } from "./spec";
export const buildRgbMixerPrompt = componentPrompt(rgbMixerSpec, {
  geometry: {
    zh: "三个原生滑杆各控制 0 到 255 的一个通道。中央色块和可复制的十六进制色号立即更新，左右两侧按 25% 和 50% 混入白色和黑色。拖动时关闭色阶过渡。色样直接拼接，白色滑块边缘与轨道保持对比。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Use native sliders for the three channels from 0 to 255. Immediately update the center swatch and copyable hex code. Mix in white and black at 25% and 50% on either side. Disable shade transitions while dragging. Join the swatches directly and keep a white rim on each slider thumb for contrast. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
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
