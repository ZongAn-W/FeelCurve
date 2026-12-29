import { componentPrompt } from "../shared/component-prompt";
import { scrollProgressLineSpec } from "./spec";

export const buildScrollProgressLinePrompt = componentPrompt(scrollProgressLineSpec, {
  geometry: {
    zh: "滚动面板约 320×170px，内含约 520px 高的文本，进度线固定在面板顶部，高 height，宽度按滚动比例，每帧按 smooth 限制接近目标的比例，光晕强度为 glow。",
    en: "Use a 320×170px scroll panel with about 520px of text. Fix the line at the top, height pixels tall, width at the scroll ratio, approaching the target by smooth each frame with glow strength.",
  },
  behavior: [
    {
      zh: "滚回顶部时进度线回到 0，滚到末尾停在 100%，页面隐藏时暂停插值并在恢复后对齐真实位置。",
      en: "At the top the line returns to 0, at the end it holds 100%, and hiding the page pauses smoothing until it realigns on return.",
    },
    {
      zh: "滚动面板可聚焦，PageDown 与 PageUp 滚动，Home 和 End 到首尾，进度值通过 aria-valuenow 或文本状态同步。",
      en: "Make the panel focusable, scroll with PageDown and PageUp, jump with Home and End, and expose progress through aria-valuenow or status text.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不拦截滚轮，不固定整页滚动条，也不在每次滚动时读取高频布局。示例只滚动内嵌面板，不记录整页滚动位置。",
    en: "The demo never traps the wheel, never pins the page scrollbar, and avoids repeated layout reads during scroll. The demo scrolls its embedded panel only and does not track page scroll.",
  },
});
