import { componentPrompt } from "../shared/component-prompt";
import { hueWheelSpec } from "./spec";
export const buildHueWheelPrompt = componentPrompt(hueWheelSpec, {
  geometry: {
    zh: "以正上方为零，顺时针取 atan2(dx, −dy) 的整度数并对 360 取正余数。环宽为 thickness，饱和度 82%，亮度 52%。显示可复制的十六进制色号和相差 30° 的两个邻色按钮。",
    en: "Measure clockwise from the top with atan2(dx, −dy) in whole degrees modulo 360. Use thickness for ring width, 82% saturation, and 52% lightness. Show a copyable hex value with adjacent hues 30° away on either side.",
  },
  behavior: [
    {
      zh: "方向键每次移动 1°，Home 和 End 定位到 0° 和 359°。",
      en: "Arrow keys move 1°. Home and End select 0° and 359°.",
    },
    {
      zh: "距中心不足 4px 时保留原角度，松手才提交，Escape 撤销预览。",
      en: "Keep the original angle within 4px of center. Commit on release and cancel the preview with Escape.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "这里只调整色相，饱和度和亮度保持固定。",
    en: "Only hue changes. Saturation and lightness stay fixed.",
  },
});
