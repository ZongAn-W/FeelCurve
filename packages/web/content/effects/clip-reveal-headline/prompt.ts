import { componentPrompt } from "../shared/component-prompt";
import { clipRevealHeadlineSpec } from "./spec";

export const buildClipRevealHeadlinePrompt = componentPrompt(clipRevealHeadlineSpec, {
  geometry: {
    zh: "标题居中占舞台宽，字号约 36px，分割线贯穿标题高度，初始位置在宽度的 split 处，手柄宽高为 handleSize 像素并以分割线为中心。",
    en: "Center a roughly 36px headline across the stage. A divider spans the headline height, starts at split percent, and carries a centered handle of handleSize pixels.",
  },
  behavior: [
    {
      zh: "拖动中按 Escape 或触发 pointercancel 时分割线回到初始 split 位置，不影响点击选择。",
      en: "Escape or pointercancel during a drag returns the divider to split without blocking text selection.",
    },
    {
      zh: "标题区域可聚焦，左右方向键每次移动 5%，Home 回初始位置，aria-valuenow 表示分割百分比。",
      en: "Focus the headline, move by 5% with arrow keys, reset with Home, and expose the split percentage through aria-valuenow.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例采用两层相同文字的绝对定位，装饰副本标记 aria-hidden，读屏只读一层。示例只演示同一句文案的两种颜色，不切换图片。",
    en: "The demo stacks two identical text layers, hides the decorative copy with aria-hidden, and lets screen readers read one layer. The demo compares two color versions of one phrase and switches no images.",
  },
});
