import { componentPrompt } from "../shared/component-prompt";
import { gradientTextSweepSpec } from "./spec";

export const buildGradientTextSweepPrompt = componentPrompt(gradientTextSweepSpec, {
  geometry: {
    zh: "单行标题居中，字号约 44px、字重 700，使用 background-clip:text，高亮带宽度占文字宽度 width，从左向右移动一次，渐变角度由 angle 决定。",
    en: "Center one 44px line at weight 700 with background-clip:text. Let the highlight band span width percent of the word, move once from left to right, and use angle for the gradient direction.",
  },
  behavior: [
    {
      zh: "扫光中移出且失去焦点时，从当前位置退回左侧起点，不循环播放或闪烁。",
      en: "Leaving and losing focus mid-sweep rewinds from the current position to the left edge without looping or flashing.",
    },
    {
      zh: "标题可聚焦，使用 Enter 重播扫光，按 Escape 立即回到基础色，正文仍按一个完整词被朗读。",
      en: "Make the headline focusable, replay with Enter, reset to the base color with Escape, and keep it readable as one word.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不在扫光时改变文字内容或字体加载，也不用额外的伪元素覆盖可读文本。示例使用单行拉丁词，中文等宽变化需要调整字号。",
    en: "The demo changes no copy or font loading during the sweep and adds no pseudo-element over the readable text. The demo uses one Latin word. Chinese copy with different widths needs a different font size.",
  },
});
