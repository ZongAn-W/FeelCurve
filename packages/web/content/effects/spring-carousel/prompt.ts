import { componentPrompt } from "../shared/component-prompt";
import { springCarouselSpec } from "./spec";

export const buildSpringCarouselPrompt = componentPrompt(springCarouselSpec, {
  geometry: {
    zh: "当前卡片占舞台宽度的约七成，卡片之间留出 gap，裁切超出容器的部分。只在当前卡片上显示标题。",
    en: "Size each card to about 70% of the stage width. Leave gap between cards, clip overflow, and show the title only on the active card.",
  },
  behavior: [
    {
      zh: "拖动中按 Escape 或触发 pointercancel 时，回到拖动开始前的锚点。",
      en: "Escape or pointercancel mid-drag returns the row to the anchor it started from.",
    },
    {
      zh: "左右方向键逐张切换，按钮焦点保持可见。",
      en: "The left and right arrow keys step between cards and keep button focus visible.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不自动轮播，也不接管页面的纵向滚动。示例只演示单排卡片，不处理无限数据加载。",
    en: "The demo does not autoplay and never blocks vertical page scrolling. The demo covers one row of cards and no infinite loading.",
  },
});
