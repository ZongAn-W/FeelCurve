import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const accordionSpec: EffectSpec = {
  slug: "accordion",
  status: "live",
  category: "layout",
  name: {
  zh: "手风琴展开",
  en: "Accordion Disclosure",
},
  tagline: {
  zh: "点按标题展开不定高内容，后续条目平滑下移",
  en: "Press a header to reveal variable-height content and push later rows down smoothly",
},
  stageHint: {
  zh: "点按任一标题",
  en: "Press any header",
},
  description: {
  zh: "适合常见问题与设置分组。一次只展开一项，内容高度由文本决定，收起后的正文退出键盘顺序。",
  en: "For FAQ sections and grouped settings. One item opens at a time, heights follow the content, and collapsed answers leave the tab order.",
},
  tags: ["accordion", "disclosure", "layout"],
  params: [
    slider("itemCount", "条目数量", "Item count", "", 2, 5, 1, 3),
    slider("duration", "过渡时长", "Transition duration", "ms", 200, 700, 20, 360),
    slider("gap", "条目间距", "Item gap", "px", 0, 12, 2, 6),
  ],
  stacks: interactionStacks("Accordion", "accordion", {
    zh: "用 Tab 聚焦标题并按 Enter 或空格开合，收起后的正文不能聚焦。连续点按不同标题时，以最后一次选择为准且不叠加中间高度。",
    en: "Tab to a header and use Enter or Space to toggle it. Collapsed content must not receive focus. When headers are pressed quickly, the last choice wins without stacking intermediate heights.",
  }),
  sourcePath: "components/effects/Accordion.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按任一标题，该项正文展开，之前打开的项目收起且下方条目平滑移动。",
      "连续点按不同标题时，以最后一次选择为准且不叠加中间高度。",
      "用 Tab 聚焦标题并按 Enter 或空格开合，收起后的正文不能聚焦。",
      "把条目数量设为 5 并连续开合，箭头旋转后仍与标题对齐。",
      "点按任一标题后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，该项正文展开，之前打开的项目收起且下方条目平滑移动。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press any header: that answer opens while the previous one closes and later rows shift smoothly.",
      "When headers are pressed quickly, the last choice wins without stacking intermediate heights.",
      "Tab to a header and use Enter or Space to toggle it. Collapsed content must not receive focus.",
      "At five items, repeated toggles keep each chevron aligned with its header after rotation.",
      "Repeat the action quickly after press any header. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and that answer opens while the previous one closes and later rows shift smoothly.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
