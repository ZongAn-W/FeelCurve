import { componentPrompt } from "../shared/component-prompt";
import { progressiveImageBlurSpec } from "./spec";

export const buildProgressiveImageBlurPrompt = componentPrompt(progressiveImageBlurSpec, {
  geometry: {
    zh: "图片容器约 300×176px、圆角 16px，加载态应用 blur 像素模糊与 scale 倍缩放，清晰层按 duration 插值透明度，完成后回到 scale 1 并保持裁切。",
    en: "Use a roughly 300×176px rounded image box. The loading state applies blur pixels and scale enlargement. The clear layer fades in over duration, then settles at scale 1 inside the clip.",
  },
  behavior: [
    {
      zh: "加载中再次点按会从当前状态重新开始，只保留一个加载计时器，卸载时清理且不更新已卸载组件。",
      en: "Pressing again mid-reveal restarts from the current state with one timer, cleared on unmount with no updates after unmount.",
    },
    {
      zh: "重新加载按钮可用 Tab 聚焦并由 Enter 触发，状态变化通过 aria-live 播报，图片提供中英文替代文本。",
      en: "Make the reload button reachable by Tab and Enter, announce state through aria-live, and provide bilingual alt text for the picture.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不准备多套模糊占位图，也不在重复加载时叠加多个定时器。示例使用本地渐变插画，不发起真实网络请求。",
    en: "The demo needs no multiple placeholder images and does not stack timers on repeated loads. The demo uses a local gradient illustration and sends no network request.",
  },
});
