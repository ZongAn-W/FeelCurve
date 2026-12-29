import { componentPrompt } from "../shared/component-prompt";
import { imageComparisonSpec } from "./spec";
export const buildImageComparisonPrompt = componentPrompt(imageComparisonSpec, {
  geometry: {
    zh: "两层图像共用尺寸和位置，底层去色，顶层右侧裁去 100% − 当前百分比。分界线使用同一百分比，圆形手柄直径为 size。",
    en: "Align equal image layers. Desaturate the base and clip 100% minus the current percentage from the right of the top layer. Center a size-diameter handle on the divider.",
  },
  behavior: [
    {
      zh: "方向键每次移动 1%，Home 和 End 完整显示一侧。",
      en: "Arrows move 1%. Home and End fully reveal either side.",
    },
    {
      zh: "横拖时允许纵向滚动，松手保留位置，Escape 和指针取消还原分界线。",
      en: "Allow vertical scrolling during horizontal drags. Release to keep the position or restore it on Escape or pointer cancellation.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "两张图片应事先对齐并使用相同裁切。",
    en: "Align and crop both source images identically first.",
  },
});
