import { componentPrompt } from "../shared/component-prompt";
import { imageMagnifierSpec } from "./spec";
export const buildImageMagnifierPrompt = componentPrompt(imageMagnifierSpec, {
  geometry: {
    zh: "从同一份 501 × 301 纹理采样和绘制镜片。横纵整数百分比分别乘 5、3 得到像素坐标。以取色点为原点放大 zoom 倍。卡片和详情的镜片半径分别为 38px 和 54px。靠边时镜框留在图内，镜心仍对准取色点。",
    en: "Draw both views from the same 501 × 301 texture. Multiply the integer x and y percentages by 5 and 3 to get the pixel coordinates. Magnify by zoom around that sample. Use a 38px radius in cards and 54px in details. Keep the lens inside the frame and center it on the sampled pixel.",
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
