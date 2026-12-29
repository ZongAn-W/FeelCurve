import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const movingUnderlineLinksSpec: EffectSpec = {
  slug: "moving-underline-links",
  status: "live",
  category: "text",
  name: {
  zh: "滑动下划线链接",
  en: "Moving Underline Links",
},
  tagline: {
  zh: "在三项链接间移动指针或焦点，下划线会从旧项滑向新项",
  en: "Hover or focus among three links and a single underline slides from the old item to the new one",
},
  stageHint: {
  zh: "把指针从第一项移到第三项",
  en: "Move the pointer from the first link to the third",
},
  description: {
  zh: "用于页脚导航和文章目录。下划线记录上一项的位置和宽度，悬停或聚焦另一项时按 duration 平移和缩放，指针离开后回到当前焦点项。",
  en: "For footer navigation and article menus. The underline records the previous position and width. Hover or focus moves and resizes it within duration, and it returns to the focused item when the pointer leaves.",
},
  tags: ["text", "underline", "link", "hover"],
  params: [
    slider("thickness", "下划线粗细", "Underline thickness", "px", 1, 4, 1, 2),
    slider("duration", "滑动时长", "Slide duration", "ms", 160, 480, 20, 280),
    slider("offset", "下划线间距", "Underline offset", "px", 2, 10, 2, 4),
  ],
  stacks: interactionStacks("MovingUnderlineLinks", "moving-underline-links", {
    zh: "链接可用 Tab 聚焦，聚焦时下划线跟到该项，Enter 触发当前链接的本地点击计数，聚焦样式清晰可见。指针移出导航后下划线回到最近获得键盘焦点的一项，若没有焦点项则停在最后激活项，不来回跳动。",
    en: "Make links reachable by Tab, move the underline on focus, trigger the local click count with Enter, and keep a clear focus style. When the pointer leaves, the underline returns to the keyboard-focused item or stays on the last active item if none is focused, without bouncing.",
  }),
  sourcePath: "components/effects/MovingUnderlineLinks.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针从第一项移到第三项，下划线从第一项平滑滑到第三项并匹配其宽度，原下划线同时离开。",
      "指针移出导航后下划线回到最近获得键盘焦点的一项，若没有焦点项则停在最后激活项，不来回跳动。",
      "链接可用 Tab 聚焦，聚焦时下划线跟到该项，Enter 触发当前链接的本地点击计数，聚焦样式清晰可见。",
      "把 thickness 设为 4px、offset 设为 10px 时下划线不遮住文字，窄舞台三项不换行，减少动态效果时直接到位。",
      "把指针从第一项移到第三项后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，下划线从第一项平滑滑到第三项并匹配其宽度，原下划线同时离开。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Move the pointer from the first link to the third: the underline slides from the first label to the third, matching its width, with no leftover line behind.",
      "When the pointer leaves, the underline returns to the keyboard-focused item or stays on the last active item if none is focused, without bouncing.",
      "Make links reachable by Tab, move the underline on focus, trigger the local click count with Enter, and keep a clear focus style.",
      "At 4px thickness and 10px offset, the underline clears the labels, all three stay on one line in the compact stage, and reduced motion jumps directly.",
      "Repeat the action quickly after move the pointer from the first link to the third. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the underline slides from the first label to the third, matching its width, with no leftover line behind.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
