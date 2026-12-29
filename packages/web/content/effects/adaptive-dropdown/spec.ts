import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const adaptiveDropdownSpec: EffectSpec = {
  slug: "adaptive-dropdown",
  status: "live",
  category: "layout",
  name: {
  zh: "自适应导航下拉菜单",
  en: "Adaptive Dropdown Menu",
},
  tagline: {
  zh: "点按另一项导航，下拉面板移动到它下方并适配内容宽度",
  en: "Press another nav item to slide the dropdown beneath it and fit the content width",
},
  stageHint: {
  zh: "点按导航栏中的另一项",
  en: "Press a different navigation item",
},
  description: {
  zh: "适合带多个分类入口的导航栏。面板从当前项滑向下一项，宽度按菜单项调整，靠近舞台边缘时向内翻转而不越界。",
  en: "For navigation bars with several categories. The panel slides to the active item, resizes to its menu entries, and flips inward at stage edges.",
},
  tags: ["menu", "dropdown", "navigation", "adaptive"],
  params: [
    slider("itemCount", "导航项数量", "Nav item count", "", 3, 6, 1, 3),
    slider("width", "面板宽度", "Panel width", "px", 180, 300, 10, 220),
    slider("duration", "移动时长", "Move duration", "ms", 140, 500, 20, 240),
  ],
  stacks: interactionStacks("AdaptiveDropdown", "adaptive-dropdown", {
    zh: "用左右方向键移动触发项，Enter 或空格开合面板，Escape 关闭并把焦点还给触发器。快速连续切换时以最后选择的项为准，中间面板不叠加或闪烁。",
    en: "Use Left and Right to move between triggers, Enter or Space to toggle, and Escape to close and refocus the trigger. When switching rapidly, the final choice wins without stacked or flashing panels.",
  }),
  sourcePath: "components/effects/AdaptiveDropdown.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按导航栏中的另一项，下拉面板移动到新项下方，宽度适配菜单且边缘仍在舞台内。",
      "快速连续切换时以最后选择的项为准，中间面板不叠加或闪烁。",
      "用左右方向键移动触发项，Enter 或空格开合面板，Escape 关闭并把焦点还给触发器。",
      "把 width 设为 300px 且 itemCount 设为 6 时，面板在窄舞台内自动收窄，所有菜单项仍可点按。",
      "点按导航栏中的另一项后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，下拉面板移动到新项下方，宽度适配菜单且边缘仍在舞台内。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press a different navigation item: the dropdown moves under the new item, resizes to its menu, and stays inside the stage.",
      "When switching rapidly, the final choice wins without stacked or flashing panels.",
      "Use Left and Right to move between triggers, Enter or Space to toggle, and Escape to close and refocus the trigger.",
      "At 300px width and six nav items, the panel narrows inside the compact stage and every menu entry stays pressable.",
      "Repeat the action quickly after press a different navigation item. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the dropdown moves under the new item, resizes to its menu, and stays inside the stage.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
