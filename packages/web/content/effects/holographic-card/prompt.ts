import { componentPrompt } from "../shared/component-prompt";
import { holographicCardSpec } from "./spec";
export const buildHolographicCardPrompt = componentPrompt(holographicCardSpec, {
  geometry: {
    zh: "按卡面宽度将横坐标映射到 0–100%，用作双倍宽渐变的位置。反光层透明度为 shine/100，圆章转角为 −2 × (x − 50) 度。",
    en: "Map horizontal position to 0–100% across a double-width gradient. Set foil opacity to shine/100 and rotate the seal by −2 × (x − 50) degrees.",
  },
  behavior: [
    {
      zh: "左右键每次移动 10%，Escape 回到中心。",
      en: "Arrow keys move 10% horizontally. Escape centers the reflection.",
    },
    {
      zh: "移出、取消触摸或失焦后复位，文字层保持静止。",
      en: "Reset on exit, touch cancellation, or blur. Keep the text layer still.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "反光仅作装饰，不能用来鉴别票据真伪。",
    en: "Decorative foil does not authenticate tickets.",
  },
});
