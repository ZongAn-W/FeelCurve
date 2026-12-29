import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const gooeyMenuSpec: EffectSpec = {
  slug: "gooey-menu",
  status: "live",
  category: "pointer",
  name: {
  zh: "液态融合菜单",
  en: "Gooey Menu",
},
  tagline: {
  zh: "点按主按钮，子按钮从底形中拉丝分离并排开",
  en: "Press the main button to stretch and separate three sub-buttons from its base",
},
  stageHint: {
  zh: "点按主按钮展开菜单",
  en: "Press the main button to open the menu",
},
  description: {
  zh: "用于快捷操作入口。底层形状通过模糊与对比滤镜暂时粘连，子项展开时拉出连接，收起时先合并再隐藏，图标保持清晰。",
  en: "For quick action launchers. Blur and contrast connect the base shapes as items open, then merge before closing. Icons stay crisp above the filter layer.",
},
  tags: ["button", "menu", "gooey", "filter"],
  params: [
    slider("openMs", "展开时长", "Open duration", "ms", 200, 600, 20, 360),
    slider("blur", "融合模糊", "Gooey blur", "px", 4, 18, 1, 10),
    slider("spread", "展开距离", "Spread distance", "px", 24, 80, 4, 48),
  ],
  stacks: interactionStacks("GooeyMenu", "gooey-menu", {
    zh: "用 Enter 或空格开合，Tab 只在展开后进入子项，按 Escape 收起并回到主按钮。展开动画中点按主按钮会反向收起，最后只保留主按钮。",
    en: "Toggle with Enter or Space, include sub-items in Tab only while open, and return focus on Escape. Pressing the main button mid-open reverses into a collapse that leaves only the main button.",
  }),
  sourcePath: "components/effects/GooeyMenu.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按主按钮展开菜单，三个子按钮从底形中拉出并排到各自位置，图标始终清晰。",
      "展开动画中点按主按钮会反向收起，最后只保留主按钮。",
      "用 Enter 或空格开合，Tab 只在展开后进入子项，按 Escape 收起并回到主按钮。",
      "把 blur 设为最大且 spread 设为最大，子按钮不越出舞台，按钮仍可逐个点按。",
      "点按主按钮展开菜单后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，三个子按钮从底形中拉出并排到各自位置，图标始终清晰。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the main button to open the menu: three sub-buttons stretch out of the base into place while their icons stay sharp.",
      "Pressing the main button mid-open reverses into a collapse that leaves only the main button.",
      "Toggle with Enter or Space, include sub-items in Tab only while open, and return focus on Escape.",
      "At maximum blur and spread, sub-buttons remain inside the stage and stay individually pressable.",
      "Repeat the action quickly after press the main button to open the menu. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and three sub-buttons stretch out of the base into place while their icons stay sharp.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
