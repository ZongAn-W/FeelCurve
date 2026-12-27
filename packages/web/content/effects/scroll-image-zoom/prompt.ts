import { componentPrompt } from "../shared/component-prompt";
import { progressRule, scrollBounds } from "../shared/scroll";
import { scrollImageZoomSpec } from "./spec";

export const buildScrollImageZoomPrompt = componentPrompt(scrollImageZoomSpec, {
  geometry: {
    zh: "缩放比例 = start + (1 - start) × p，容器圆角 = radius × (1 - p) px。以中心为原点缩放，终点铺满视口。",
    en: "Set scale = start + (1 - start) × p and container border radius = radius × (1 - p) px. Scale from the center to fill the viewport.",
  },
  behavior: [progressRule, scrollBounds, {
    zh: "固定容器尺寸并裁切溢出，图片按 cover 等比填充，保留替代文本。",
    en: "Use a fixed frame with clipped overflow, preserve the image aspect ratio with cover sizing, and keep alternative text.",
  }],
  avoid: {
    zh: "不要逐帧更改布局宽高或反复加载图片。",
    en: "Avoid resizing the layout or reloading the image on each frame.",
  },
});
