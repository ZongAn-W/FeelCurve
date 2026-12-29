import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "cart-updates";
export const cartUpdatesSpec: EffectSpec = {
  slug,
  status: "live",
  category: "text",
  name: { zh: "购物车数量更新", en: "Cart Updates" },
  tagline: {
    zh: "点按加减同步更新合计，数量归零时只留加号",
    en: "Adjust an item to update the total and collapse empty rows to a plus button",
  },
  description: {
    zh: "咖啡店点单时可以随时补回刚移除的商品。点按加减同步更新合计，数量归零时只留加号。",
    en: "Let customers add a removed drink back to a café order. Adjust an item to update the total and collapse empty rows to a plus button.",
  },
  stageHint: {
    zh: "点按加减按钮，试试把数量减到零",
    en: "Use plus and minus to take a quantity down to zero",
  },
  tags: ["cart", "quantity", "subtotal", "伸缩胶囊"],
  params: [
    slider("width", "展开宽度", "Open width", "px", 94, 126, 4, defaults.width),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("CartUpdates", slug, {
    zh: "归零前把焦点移到同一行加号，保留行和单价。",
    en: "Move focus to the same plus before hiding minus. Keep the row and unit price.",
  }),
  sourcePath: "components/effects/CartUpdates.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "商品数量从 1 减到 0，合计从 12 降到 0，焦点落在加号，再按一次恢复。",
      "按 Enter 加一件，达到 9 时停用加号。",
      "归零前把焦点移到同一行加号，保留行和单价。",
      "第二行增加一件，第一行数量不变，合计增加 8。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Start with one item. Remove it to drop the total from 12 to 0, focus plus, and add it back.",
      "Press Enter to add one. Disable plus at 9.",
      "Move focus to the same plus before hiding minus. Keep the row and unit price.",
      "Add one item in row two. Row one stays unchanged and the total increases by 8.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
