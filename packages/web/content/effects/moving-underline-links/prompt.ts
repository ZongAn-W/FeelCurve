import { componentPrompt } from "../shared/component-prompt";
import { movingUnderlineLinksSpec } from "./spec";

export const buildMovingUnderlineLinksPrompt = componentPrompt(movingUnderlineLinksSpec, {
  geometry: {
    zh: "三项链接水平排布，间距相等，行高 40px，下划线高 thickness，位于文字下方 offset 像素，宽度贴合当前项，初始停在第一项。加重链接文字，保留橙色滑动下划线。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Share the stage across three links in a 40px row. Match the underline to the active label width. Set its height to thickness and place it offset pixels below the label, starting with the first link. Give links more weight and retain the moving orange underline. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "指针移出导航后下划线回到最近获得键盘焦点的一项，若没有焦点项则停在最后激活项，不来回跳动。",
      en: "When the pointer leaves, the underline returns to the keyboard-focused item or stays on the last active item if none is focused, without bouncing.",
    },
    {
      zh: "链接可用 Tab 聚焦，聚焦时下划线跟到该项，Enter 触发当前链接的本地点击计数，聚焦样式清晰可见。",
      en: "Make links reachable by Tab, move the underline on focus, trigger the local click count with Enter, and keep a clear focus style.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不为每项渲染独立下划线，也不在快速切换时叠加多条线。示例只更新本地点击计数，不跳转到其他页面。",
    en: "The demo renders one shared underline, not one per item, and never stacks lines during rapid movement. The demo updates a local click count and navigates nowhere.",
  },
});
