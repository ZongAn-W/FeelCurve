import { componentPrompt } from "../shared/component-prompt";
import { directionalRevealSpec } from "./spec";
export const buildDirectionalRevealPrompt = componentPrompt(directionalRevealSpec, {
  geometry: {
    zh: "将指针位置归一化为 x、y，从 x、1−x、y、1−y 中找最小值确定左、右、上、下。遮罩沿对应轴移动 travel%，离开时重新计算。",
    en: "Normalize the pointer to x and y. Find the minimum of x, 1−x, y, and 1−y for left, right, top, and bottom. Move the mask by travel% and recompute the edge on exit.",
  },
  behavior: [
    {
      zh: "键盘聚焦显示说明，Escape 或失焦收起。",
      en: "Keyboard focus reveals the caption. Escape or blur hides it.",
    },
    {
      zh: "触屏点按切换，反向移动时从当前遮罩位置继续。",
      en: "Tap to toggle. Reverse an active animation from its current position.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "关键信息应常驻卡面或提供可聚焦入口。",
    en: "Keep essential information visible or reachable by keyboard.",
  },
});
