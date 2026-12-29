import { componentPrompt } from "../shared/component-prompt";
import { imageMagnifierSpec } from "./spec";
export const buildImageMagnifierPrompt = componentPrompt(imageMagnifierSpec, {
  geometry: {
    zh: "以指针百分比为缩放原点，在半径 38px 的圆内放大 zoom 倍。横向按 sRGB 从 #FFB440 插值到 #5040FF，纵向乘以 1 − y/100 取色。",
    en: "Scale by zoom around the pointer percentages inside a 38px radius. Interpolate sRGB from #FFB440 to #5040FF across x and multiply by 1 − y/100.",
  },
  behavior: [
    {
      zh: "方向键每次移动 5%，坐标限制在 0–100%。",
      en: "Arrow keys move 5% per press and stop at 0% and 100%.",
    },
    {
      zh: "中心点取整到百分比，松手提交，Escape 或指针取消时还原取色位置。",
      en: "Round coordinates to whole percentages. Commit on release and restore the sample on Escape or pointer cancellation.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "示例按渐变公式取色，换成照片后要读取原图像素。",
    en: "The demo samples a computed gradient. For photos, read the original pixels.",
  },
});
