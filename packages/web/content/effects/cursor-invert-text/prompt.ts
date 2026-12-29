import { componentPrompt } from "../shared/component-prompt";
import { cursorInvertTextSpec } from "./spec";

export const buildCursorInvertTextPrompt = componentPrompt(cursorInvertTextSpec, {
  geometry: {
    zh: "标题占舞台中心，圆形覆盖层直径由 radius 决定，边缘羽化 softness 像素，外环宽 ring 像素，差值混合层被舞台圆角裁切。",
    en: "Center the headline. The circular overlay has a radius, a softness feather, and a ring-wide outline. A difference-blended layer stays clipped by the rounded stage.",
  },
  behavior: [
    {
      zh: "指针离开舞台后圆形回到默认隐藏位置，不留下反色残影，按 Escape 也立即隐藏。",
      en: "When the pointer leaves, the circle returns to its hidden rest position with no residual inversion, and Escape hides it too.",
    },
    {
      zh: "标题可聚焦，聚焦时圆形出现在舞台中央，方向键移动位置，按 Escape 隐藏，文本只被朗读一次。",
      en: "Focus the headline to reveal the circle at center, move it with arrow keys, hide it with Escape, and read the text once.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不依赖 SVG 滤镜，也不移动标题本身的排版位置。示例只反色舞台内的标题层，不读取页面底色。",
    en: "The demo needs no SVG filter and never moves the headline's layout position. The demo inverts only the stage headline layer and does not sample the page background.",
  },
});
