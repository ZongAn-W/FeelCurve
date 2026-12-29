import { componentPrompt } from "../shared/component-prompt";
import { spotlightGridSpec } from "./spec";

export const buildSpotlightGridPrompt = componentPrompt(spotlightGridSpec, {
  geometry: {
    zh: "点阵覆盖整个舞台，点间距为 cell，点半径 3px，聚光半径 radius 内的点按距离线性映射到 intensity。",
    en: "Cover the stage with dots spaced by cell at a 3px radius. Within radius, map distance linearly into intensity.",
  },
  behavior: [
    {
      zh: "指针离开舞台后高光平滑衰减回默认亮度，不留下固定亮点。",
      en: "After the pointer leaves, the highlight fades back to rest with no fixed bright spot.",
    },
    {
      zh: "舞台可聚焦，左右方向键移动聚光中心，按 Escape 回到中央。",
      en: "Make the stage focusable, move the spotlight with arrow keys, and center it with Escape.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不为每个点绑定事件，只用一次指针移动更新聚光中心。示例只演示装饰网格，不承载可点击的数据点。",
    en: "The demo attaches no per-dot events and updates one spotlight center on pointer move. The demo is a decorative grid and carries no clickable data points.",
  },
});
