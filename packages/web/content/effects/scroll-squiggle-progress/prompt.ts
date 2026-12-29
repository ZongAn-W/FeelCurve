import { componentPrompt } from "../shared/component-prompt";
import { scrollSquiggleProgressSpec } from "./spec";

export const buildScrollSquiggleProgressPrompt = componentPrompt(scrollSquiggleProgressSpec, {
  geometry: {
    zh: "SVG 位于面板约 320×70px 的顶部，波浪线沿水平中线反复起伏，极差为 amplitude，一个完整波长为 wavelength，路径总长按滚动进度露出，端点圆点半径等于描边宽度。",
    en: "Place an SVG at the top of the panel, about 320×70px. The wave undulates around the midline by amplitude, repeats every wavelength, reveals in proportion to scroll, and carries an endpoint dot with a radius equal to stroke.",
  },
  behavior: [
    {
      zh: "滚回顶部时波浪线缩回起点且圆点回到起点，滚到底部时整条路径可见且圆点停在终点。",
      en: "At the top the line retracts and the dot returns to the start; at the bottom the whole path is visible and the dot rests at its end.",
    },
    {
      zh: "滚动面板可聚焦，ArrowDown 与 PageUp 可滚动，Home 与 End 到首尾，进度百分比在可读状态区同步。",
      en: "Make the panel focusable, scroll with ArrowDown and PageUp, jump with Home and End, and sync progress percent to a readable status.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不使用路径测量库，也不在滚动时重建 SVG 元素。示例只绘制一条本地生成的装饰路径，不代表真实测量数据。",
    en: "The demo adds no path-measuring library and does not rebuild SVG elements during scroll. The demo draws one locally generated decorative path and represents no measured data.",
  },
});
