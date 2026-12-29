import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "expanding-search";
export const expandingSearchSpec: EffectSpec = {
  slug,
  status: "live",
  category: "text",
  name: { zh: "搜索框展开", en: "Expanding Search" },
  tagline: {
    zh: "点放大镜展开输入框，关闭后恢复为图标",
    en: "Select the magnifier to expand a field and close it to restore the icon",
  },
  description: {
    zh: "给空间有限的工具栏加入搜索。点放大镜展开输入框，关闭后恢复为图标。",
    en: "Add search to a compact toolbar. Select the magnifier to expand a field and close it to restore the icon.",
  },
  stageHint: {
    zh: "点放大镜输入关键词，按 Escape 收起",
    en: "Press the magnifier to type. Escape closes the field",
  },
  tags: ["search", "field", "分隔线擦开搜索框与逐字输入"],
  params: [
    slider("width", "展开宽度", "Open width", "px", 196, 276, 8, defaults.width),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("ExpandingSearch", slug, {
    zh: "关闭按钮和 Escape 清空文本，收起后输入框退出 Tab 顺序。",
    en: "The close button and Escape clear text. Remove the collapsed field from the tab order.",
  }),
  sourcePath: "components/effects/ExpandingSearch.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "打开后输入 2 个字，按 Escape 清空收起，焦点回到放大镜。",
      "Enter 通过回调提交关键词，输入法组字期间不提交。",
      "关闭按钮和 Escape 清空文本，收起后输入框退出 Tab 顺序。",
      "展开宽度设为 196px，输入长关键词后仍能点到关闭按钮。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Open the field and type two letters. Escape clears the query, closes the field, and refocuses the magnifier.",
      "Send the query through a callback on Enter. Skip submission during IME composition.",
      "The close button and Escape clear text. Remove the collapsed field from the tab order.",
      "At 196px open width, the close button stays reachable with a long query.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
