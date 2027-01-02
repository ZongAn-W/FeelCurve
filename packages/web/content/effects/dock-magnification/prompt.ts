import { componentPrompt } from "../shared/component-prompt";
import { DOCK_GAP } from "./constants";
import { dockMagnificationSpec } from "./spec";

export const buildDockMagnificationPrompt = componentPrompt(dockMagnificationSpec, {
  geometry: {
    zh: `按静止中心测距 d，间距 ${DOCK_GAP}px。t = min(1, d / radius)，倍率 = 1 + (magnification − 1) × (1 + cos(πt)) / 2。按放大后的宽度依次排列，居中，再乘 min(1, 可用宽度 / 总宽度)。中性底托衬托彩色图标，保留当前项圆点。用底色分层，去掉常驻外框，保留键盘焦点。`,
    en: `Measure d from each resting center with a ${DOCK_GAP}px gap. Set t = min(1, d / radius) and scale = 1 + (magnification − 1) × (1 + cos(πt)) / 2. Center the row using cumulative scaled widths and gaps, then fit by min(1, available width / total width). Use a neutral dock behind the colorful icons and keep the active dot. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.`,
  },
  behavior: [
    {
      zh: "按钮以底部中心为原点，用质量 1、stiffness 和 damping 驱动水平位移和缩放。监听容器尺寸变化。",
      en: "Set each button origin to bottom center. Animate x and scale with unit-mass springs using stiffness and damping. Observe container size changes.",
    },
    {
      zh: "用带名称的按钮和 aria-pressed 标记选择。键盘聚焦等同指针到达图标中心。触摸结束、移出或失焦时复位。减少动态效果时仅切换选择。",
      en: "Use named buttons with aria-pressed. Treat keyboard focus as a pointer at the resting center. Reset on touch end, leave, or blur. Keep only selection changes for reduced motion.",
    },
  ],
  avoid: {
    zh: "不要用动画中的位置重新测距，也不要在每帧修改布局宽度。",
    en: "Do not measure animated centers or animate layout widths on every frame.",
  },
});
