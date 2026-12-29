import { componentPrompt } from "../shared/component-prompt";
import { expandingPanelsSpec } from "./spec";

export const buildExpandingPanelsPrompt = componentPrompt(expandingPanelsSpec, {
  geometry: {
    zh: "面板一行占满舞台宽约 300px、高 170px，间隙 6px，共有 panels 块，活动项占据剩余宽度，非活动项宽为其均分宽度的 inactive 百分比，只在展开时显示标题。",
    en: "Use a 300×170px row with 6px gaps and set the panel count to panels. Each collapsed panel keeps inactive percent of an equal share. Give the expanded panel the remaining width and show its title.",
  },
  behavior: [
    {
      zh: "快速连续切换时以最新目标为准，中间面板不残留活动样式或半透明遮挡。",
      en: "Rapid switches settle on the latest target with no leftover active styles or translucent overlays.",
    },
    {
      zh: "面板使用按钮或 tab 语义可聚焦，左右方向键切换活动项，Enter 不拦截，aria-expanded 与标题同步。",
      en: "Use button or tab semantics, activate panels with Left and Right, leave Enter unclaimed, and sync aria-expanded with the caption.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不靠改字号让文字适应窄面板，也不在切换时改变整行高度。示例使用本地渐变背景，不加载外部照片。",
    en: "The demo never shrinks type to force labels into narrow cards and never changes row height. The demo uses local gradient backgrounds and loads no external photos.",
  },
});
