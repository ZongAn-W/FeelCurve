import { componentPrompt } from "../shared/component-prompt";
import { reorderListSpec } from "./spec";

export const buildReorderListPrompt = componentPrompt(reorderListSpec, {
  geometry: {
    zh: "列表占满舞台宽度，行高随条目数和可用高度调整，最高 54px。行间距为 gap，右侧留出拖拽把手。",
    en: "Fill the stage width. Fit the rows to the available height and item count, up to 54px per row. Leave gap between rows and place the drag handles on the right.",
  },
  behavior: [
    {
      zh: "拖动中按 Escape 或触发 pointercancel 时，所有行恢复原顺序。",
      en: "Escape or pointercancel during a drag restores every row to its starting order.",
    },
    {
      zh: "聚焦把手后用上下方向键移动一行，并在完成时播报新位置。",
      en: "Focus a handle and use the up and down arrow keys to move a row, announcing the new position.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不接入拖拽排序库，也不在拖动中重新挂载各行。示例只维护本地顺序，不负责保存到服务器。",
    en: "The demo does not use a sorting library or remount rows during a drag. The demo keeps order locally and leaves persistence to the host app.",
  },
});
