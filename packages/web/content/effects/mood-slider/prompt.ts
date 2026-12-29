import { componentPrompt } from "../shared/component-prompt";
import { moodSliderSpec } from "./spec";
export const buildMoodSliderPrompt = componentPrompt(moodSliderSpec, {
  geometry: {
    zh: "把 1–5 分映射到五种底色。SVG 嘴角固定在 y=53，二次曲线控制点高度为 53 + (评分 − 3) × curve。",
    en: "Map scores 1–5 to five fills. Anchor the SVG mouth at y=53 and set the quadratic control point to 53 + (score − 3) × curve.",
  },
  behavior: [
    {
      zh: "聚焦滑块后按方向键逐分调整，Home 和 End 到首尾。",
      en: "Focus the range and change one point per arrow key. Home and End reach the limits.",
    },
    {
      zh: "用原生范围输入提供名称和数值，切换时同步更新分数和表情。",
      en: "Expose the label and value through a native range. Keep score and expression in sync.",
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
