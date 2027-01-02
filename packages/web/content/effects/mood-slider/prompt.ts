import { componentPrompt } from "../shared/component-prompt";
import { moodSliderSpec } from "./spec";
export const buildMoodSliderPrompt = componentPrompt(moodSliderSpec, {
  geometry: {
    zh: "沿滑轨画出五个彩色刻度，放大当前刻度。给脸加高光和腮红，把 1–5 分映射到五种底色，眼睛的垂直半径为 5 − |评分 − 3| × 0.8。SVG 嘴角固定在 y=53，二次曲线控制点高度为 53 + (评分 − 3) × curve。表情用中性底衬托，保留彩色轨道和位置环。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Show five color stops and enlarge the active one. Add highlights and blush to the face. Map scores 1–5 to five fills. Set the vertical eye radius to 5 − |score − 3| × 0.8. Anchor the SVG mouth at y=53 and set the quadratic control point to 53 + (score − 3) × curve. Keep the expression on a neutral base with a colorful track and a visible position ring. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "聚焦滑块后按方向键逐分调整，Home 和 End 到首尾。",
      en: "Focus the range and change one point per arrow key. Home and End reach the limits.",
    },
    {
      zh: "用原生滑块读出评分和满分。快速从 5 分切回 1 分时，底色和嘴型从当前画面过渡到 1 分。",
      en: "Use a native range and announce the score out of 5. When switching quickly from 5 to 1, animate the fill and mouth from their current appearance to the final score.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "保留数字，避免仅靠表情区分评分。",
    en: "Keep the numeric score visible alongside the face.",
  },
});
