import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const masonryFilterSpec: EffectSpec = {
  slug: "masonry-filter",
  status: "live",
  category: "layout",
  name: {
  zh: "筛选重排卡片墙",
  en: "Filtered Card Wall",
},
  tagline: {
  zh: "点按分类后，保留的卡片平滑移到新位置，隐藏的卡片缩小淡出",
  en: "Press a category and matching cards glide to new slots while hidden cards shrink and fade",
},
  stageHint: {
  zh: "点按另一个分类标签",
  en: "Press a different category tab",
},
  description: {
  zh: "用于作品集和商品列表。卡片按分类过滤后使用位置过渡重新排布，容器高度跟随结果数量，移除的卡片退出后不再可聚焦。",
  en: "For portfolios and product lists. Filtered cards reposition with animated transforms, container height follows the new count, and removed cards leave the tab order after exiting.",
},
  tags: ["filter", "grid", "layout", "flip"],
  params: [
    slider("items", "卡片数量", "Card count", "", 6, 12, 1, 8),
    slider("duration", "重排时长", "Reorder duration", "ms", 220, 600, 20, 360),
    slider("gap", "卡片间距", "Card gap", "px", 6, 14, 2, 8),
  ],
  stacks: interactionStacks("MasonryFilter", "masonry-filter", {
    zh: "分类标签使用按钮并标明选中状态，Tab 可聚焦全部标签，Enter 或空格触发筛选，卡片文案仍按顺序可读。快速连续切换分类时只保留最新分类的结果，离场卡片不重新出现或占用点击区域。",
    en: "Use buttons with a selected state for categories, make all reachable by Tab, filter with Enter or Space, and keep card copy readable in order. With rapid category switches only the latest result remains, and exiting cards do not reappear or capture clicks.",
  }),
  sourcePath: "components/effects/MasonryFilter.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按另一个分类标签，匹配的卡片移动到新行列位置，不匹配的卡片缩小淡出，重排在 duration 内完成且没有卡片重叠。",
      "快速连续切换分类时只保留最新分类的结果，离场卡片不重新出现或占用点击区域。",
      "分类标签使用按钮并标明选中状态，Tab 可聚焦全部标签，Enter 或空格触发筛选，卡片文案仍按顺序可读。",
      "把 items 设为 12、gap 设为 14px 时窄舞台内卡片不溢出，筛选后容器高度随结果数量变化，减少动态效果时直接重排。",
      "点按另一个分类标签后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，匹配的卡片移动到新行列位置，不匹配的卡片缩小淡出，重排在 duration 内完成且没有卡片重叠。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press a different category tab: matching cards move to new row and column positions, others shrink and fade, and reflow finishes within duration without overlap.",
      "With rapid category switches only the latest result remains, and exiting cards do not reappear or capture clicks.",
      "Use buttons with a selected state for categories, make all reachable by Tab, filter with Enter or Space, and keep card copy readable in order.",
      "At 12 items and 14px gaps, cards fit the compact stage, container height follows the result count after filtering, and reduced motion reflows instantly.",
      "Repeat the action quickly after press a different category tab. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and matching cards move to new row and column positions, others shrink and fade, and reflow finishes within duration without overlap.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
