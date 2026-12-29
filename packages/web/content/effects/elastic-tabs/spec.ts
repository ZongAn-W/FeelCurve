import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const elasticTabsSpec: EffectSpec = {
  slug: "elastic-tabs",
  status: "live",
  category: "layout",
  name: {
  zh: "弹性标签指示条",
  en: "Elastic Tabs",
},
  tagline: {
  zh: "切换标签时指示条先拉长再回弹，停在新的选中项下方",
  en: "Switching tabs stretches the indicator before it rebounds under the new active label",
},
  stageHint: {
  zh: "点按另一个标签",
  en: "Press a different tab",
},
  description: {
  zh: "用于内容分区导航。指示条跟踪标签宽度和位置，切换时轻微拉长，落位后回弹贴合文字，下方只显示当前面板。",
  en: "For section navigation. The indicator tracks each tab's width and position, stretches while it moves, and settles under the active label while only one panel stays visible.",
},
  tags: ["tabs", "indicator", "spring", "navigation"],
  params: [
    slider("duration", "移动时长", "Move duration", "ms", 220, 600, 20, 360),
    slider("stretch", "拉伸量", "Stretch", "px", 2, 18, 2, 10),
    slider("gap", "标签间距", "Tab gap", "px", 2, 10, 2, 4),
  ],
  stacks: interactionStacks("ElasticTabs", "elastic-tabs", {
    zh: "标签使用 tablist 与 tab 语义，左右方向键切换并同步 aria-selected 与面板关联。动画未结束时再次切换，从当前位置转向最新目标，不抖动或残留旧指示条。",
    en: "Use tablist and tab semantics, switch with Left and Right, and keep aria-selected linked to the matching panel. Switching again before the motion ends redirects from the current position to the newest target with no jitter or leftover indicator.",
  }),
  sourcePath: "components/effects/ElasticTabs.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按另一个标签，指示条移动并先拉长 stretch 像素，在 duration 内回弹贴合目标标签宽度，面板同步切换。",
      "动画未结束时再次切换，从当前位置转向最新目标，不抖动或残留旧指示条。",
      "标签使用 tablist 与 tab 语义，左右方向键切换并同步 aria-selected 与面板关联。",
      "把 duration 设为 600ms、stretch 设为 18px，四个标签等距排布，指示条始终在标签栏范围内且不遮住文字。",
      "点按另一个标签后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，指示条移动并先拉长 stretch 像素，在 duration 内回弹贴合目标标签宽度，面板同步切换。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press a different tab: the indicator moves, stretches by stretch pixels, then rebounds to the target tab width within duration while the panel switches.",
      "Switching again before the motion ends redirects from the current position to the newest target with no jitter or leftover indicator.",
      "Use tablist and tab semantics, switch with Left and Right, and keep aria-selected linked to the matching panel.",
      "At 600ms and 18px stretch, four tabs stay evenly spaced, the indicator never leaves the row, and it does not cover text.",
      "Repeat the action quickly after press a different tab. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the indicator moves, stretches by stretch pixels, then rebounds to the target tab width within duration while the panel switches.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
