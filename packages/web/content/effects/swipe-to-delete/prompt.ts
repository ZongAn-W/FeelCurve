import { componentPrompt } from "../shared/component-prompt";
import { swipeToDeleteSpec } from "./spec";

export const buildSwipeToDeletePrompt = componentPrompt(swipeToDeleteSpec, {
  geometry: {
    zh: "每行独立使用圆角底色，行间留 5px 空隙，左滑露出红色删除区。行高 height，操作区宽 96px 固定在右侧，内容最大位移 96px，阈值按 96px 的 threshold 百分比计算，回弹与吸附均在 snapMs 内完成。",
    en: "Give each row a rounded fill with 5px between rows. Swiping left reveals a red delete action. Set row height to height and fix a 96px action area on the right. Content travel caps at 96px, and threshold is a percentage of that 96px. Return and snap both take snapMs.",
  },
  behavior: [
    {
      zh: "未到阈值就松手，或拖动中按 Escape 与触发 pointercancel 时，行在 snapMs 内回到原位且不删除。",
      en: "Releasing early, Escape, or pointercancel returns the row within snapMs without deleting.",
    },
    {
      zh: "每行提供可见的删除按钮，Tab 可聚焦，按 Enter 或空格删除，焦点移到下一行或列表末尾。",
      en: "Give each row a visible delete button reachable by Tab, delete with Enter or Space, and move focus to the next row or list end.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不嵌套可横向滚动的父容器，也不在每次指针移动时触发重排动画。示例只删除本地列表项，不持久化数据。",
    en: "The demo avoids a horizontally scrollable parent and does not start a layout animation on every pointer move. The demo removes local rows only and stores no data.",
  },
});
