import { componentPrompt } from "../shared/component-prompt";
import { scrollGalleryDriftSpec } from "./spec";

export const buildScrollGalleryDriftPrompt = componentPrompt(scrollGalleryDriftSpec, {
  geometry: {
    zh: "在约 320×186px 的面板中固定画廊轨道。每张卡片约 110×152px，间距 gap，共 cards 张。最大横向位移为轨道溢出宽度乘以 drift 百分比。",
    en: "Keep the track in view inside a 320×186px scroll panel. Set the number of tiles to cards. Size them at 110×152px with gap pixels between them. Cap horizontal travel at drift percent of the overflow width.",
  },
  behavior: [
    {
      zh: "滚回顶部时轨道回到起点，卡片两端由遮罩裁切且不穿出面板圆角。",
      en: "At the top the track returns to its start, and masks clip cards without letting them leave the rounded panel.",
    },
    {
      zh: "面板可聚焦，方向键滚动纵向内容，Home 与 End 到首尾，焦点进入卡片时其边缘保持可见。",
      en: "Make the panel focusable, scroll it with arrow keys and Home or End, and keep a focused card visible within the mask.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不依赖第三方轮播库，也不把横向轨道改成可独立横向滚动的容器。示例只映射内嵌面板的纵向滚动，不接管页面滚轮做全屏横向滚动。",
    en: "The demo needs no carousel library and does not make the horizontal track a separate scroller. The demo maps embedded vertical scroll only and does not hijack page wheels for full-screen horizontal scrolling.",
  },
});
