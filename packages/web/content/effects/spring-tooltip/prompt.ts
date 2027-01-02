import { componentPrompt } from "../shared/component-prompt";
import { springTooltipSpec } from "./spec";

export const buildSpringTooltipPrompt = componentPrompt(springTooltipSpec, {
  geometry: {
    zh: "三个 40×40px 图标按钮居中排成一行，气泡高 30px，箭头宽高由 arrow 决定，气泡在按钮上方 offset 像素，靠近舞台顶部时改为下方显示。灰色图标键共用底板，悬停时只点亮当前键。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Center three 40×40px icon buttons in a row. The bubble is 30px tall with an arrow sized by arrow, offset above the button. Near the stage top, flip it below. Set gray keys on one tray and highlight only the hovered key. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "指针离开工具栏后提示隐藏，键盘焦点仍在按钮时保持显示，按 Escape 立即隐藏。",
      en: "Leaving the toolbar hides the tip unless keyboard focus remains on a button, and Escape hides it immediately.",
    },
    {
      zh: "每个图标按钮提供中英文可访问名称，Tab 聚焦时显示对应提示，左右方向键可在同一行按钮间移动焦点。",
      en: "Give each icon button an accessible name, show its tip on Tab focus, and move focus among the row with Left and Right.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不把提示气泡渲染到会被裁切的父容器外，也不在切换时闪回原点。示例只演示提示气泡，按钮不执行真实编辑操作。",
    en: "The demo keeps the tooltip out of clipped ancestors and never flashes it back to the origin when switching. The demo shows tooltips only. The buttons perform no real editing.",
  },
});
