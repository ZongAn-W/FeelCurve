import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const animatedPlanCardsSpec: EffectSpec = {
  slug: "animated-plan-cards",
  status: "live",
  category: "layout",
  name: {
  zh: "套餐单选卡片",
  en: "Animated Plan Cards",
},
  tagline: {
  zh: "点选套餐时选中卡片轻微上浮并展开权益，其他卡片回到未选中态",
  en: "Selecting a plan lifts its card and opens its benefits while the other cards settle back",
},
  stageHint: {
  zh: "点按另一张套餐卡片",
  en: "Press a different plan card",
},
  description: {
  zh: "用于定价页。卡片在同一行，选中项边框和背景过渡到强调态，权益列表展开，其他项恢复低对比，外层容器高度保持稳定。",
  en: "For pricing pages. Cards share one row. The selected card transitions its border and fill, opens a short benefit list, and lowers the contrast of others while the outer height stays fixed.",
},
  tags: ["radio", "cards", "selection", "form"],
  params: [
    slider("cards", "卡片数量", "Card count", "", 2, 4, 1, 3),
    slider("expandMs", "展开时长", "Expand duration", "ms", 220, 600, 20, 360),
    slider("lift", "上浮高度", "Lift", "px", 2, 10, 2, 4),
  ],
  stacks: interactionStacks("AnimatedPlanCards", "animated-plan-cards", {
    zh: "每张卡片使用原生单选项或带 role=radio 的可聚焦元素，方向键与空格切换，aria-checked 与名称同步。动画进行中连续点选不同卡片时以最后选择为准，不出现两张同时展开或高度叠加。",
    en: "Use native radios or focusable role=radio cards, switch with arrows and Space, and keep aria-checked synced with names. Rapid picks settle on the latest card with never two cards expanded or stacked heights.",
  }),
  sourcePath: "components/effects/AnimatedPlanCards.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按另一张套餐卡片，新卡片在 expandMs 内上浮、边框与底色切换并展开权益，旧卡片平滑回到未选中状态。",
      "动画进行中连续点选不同卡片时以最后选择为准，不出现两张同时展开或高度叠加。",
      "每张卡片使用原生单选项或带 role=radio 的可聚焦元素，方向键与空格切换，aria-checked 与名称同步。",
      "把 cards 设为 4、lift 设为 10px 时四张卡片在窄舞台不溢出，展开权益不把容器撑出舞台，减少动态效果时直接切换选中态。",
      "点按另一张套餐卡片后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，新卡片在 expandMs 内上浮、边框与底色切换并展开权益，旧卡片平滑回到未选中状态。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press a different plan card: the new card lifts, changes border and fill, and opens benefits within expandMs while the old one settles back.",
      "Rapid picks settle on the latest card with never two cards expanded or stacked heights.",
      "Use native radios or focusable role=radio cards, switch with arrows and Space, and keep aria-checked synced with names.",
      "At four cards and 10px lift, all cards fit the compact stage, opened benefits stay inside, and reduced motion switches selection directly.",
      "Repeat the action quickly after press a different plan card. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the new card lifts, changes border and fill, and opens benefits within expandMs while the old one settles back.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
