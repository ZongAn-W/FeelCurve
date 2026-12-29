import { componentPrompt } from "../shared/component-prompt";
import { cornerPeelSpec } from "./spec";

export const buildCornerPeelPrompt = componentPrompt(cornerPeelSpec, {
  geometry: {
    zh: "卡片约 300×180px，右下角热点为 corner 像素见方，拖动投影到对角方向的行程限制为 peel，卷角用三角渐变表现并露出背面层。",
    en: "Use a roughly 300×180px card with a corner hotspot of corner pixels. Project drag travel onto the diagonal and cap it at peel, rendering a folded triangle over the back layer.",
  },
  behavior: [
    {
      zh: "未越线松手、按 Escape 或触发 pointercancel 时，卷角在 springMs 内贴回且卡片保持正面。",
      en: "Releasing before halfway, Escape, or pointercancel lays the corner flat within springMs and keeps the front visible.",
    },
    {
      zh: "卡片可聚焦，按 Enter 或空格在正面和背面间切换，并读出当前面名称。",
      en: "Focus the card, flip with Enter or Space, and announce the current side.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不在拖动时重排正文，也不请求额外的阴影图片。示例只演示一张本地图卡，不请求远程图片。",
    en: "The demo does not reflow its copy during a drag and loads no extra shadow image. The demo uses one local card and requests no remote image.",
  },
});
