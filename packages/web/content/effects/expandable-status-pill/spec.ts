import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "expandable-status-pill";
export const expandableStatusPillSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "展开式通知胶囊", en: "Expandable Status Pill" },
  tagline: {
    zh: "点开未读胶囊，逐条查看消息，已读后数量递减",
    en: "Expand the pill to read messages and lower the unread count",
  },
  description: {
    zh: "在工具栏中快速浏览未读通知。点开未读胶囊，逐条查看消息，已读后数量递减。",
    en: "Preview unread notifications in a toolbar. Expand the pill to read messages and lower the unread count.",
  },
  stageHint: {
    zh: "展开胶囊，逐条标为已读",
    en: "Expand the pill and mark each message as read",
  },
  tags: ["inbox", "island", "流体通知岛", "list"],
  params: [
    slider("width", "展开宽度", "Open width", "px", 204, 268, 8, defaults.width),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("ExpandableStatusPill", slug, {
    zh: "读到最后显示全部已读，收起时禁用内部焦点，重复收起不改计数。",
    en: "Show an empty state after the last message. Make closed content inert and preserve the count on collapse.",
  }),
  sourcePath: "components/effects/ExpandableStatusPill.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "展开后读完第 1 条，未读数从 3 变 2，收起再展开仍为 2。",
      "Enter 展开，Escape 收起并聚焦触发按钮。",
      "读到最后显示全部已读，收起时禁用内部焦点，重复收起不改计数。",
      "最后一条标记已读后显示 0，重新展开不会出现负数。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Read the first message. The count drops from 3 to 2 and stays at 2 after reopening.",
      "Enter expands. Escape closes and restores focus to the trigger.",
      "Show an empty state after the last message. Make closed content inert and preserve the count on collapse.",
      "Mark the last item as read. Reopening keeps the unread count at 0.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
