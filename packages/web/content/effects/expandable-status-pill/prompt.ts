import { componentPrompt } from "../shared/component-prompt";
import { expandableStatusPillSpec } from "./spec";
export const buildExpandableStatusPillPrompt = componentPrompt(expandableStatusPillSpec, {
  geometry: {
    zh: "从 160×48px 展开到 width × 142px。按消息索引展示下一条，未读数为消息总数减去已读数。加宽胶囊，计数用等宽数字，消息上下留白。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Expand from 160×48px to width × 142px. Advance the message index and subtract it from the total for the unread count. Widen the pill, use tabular counts, and space the message away from the actions. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "Enter 展开，Escape 收起并聚焦触发按钮。",
      en: "Enter expands. Escape closes and restores focus to the trigger.",
    },
    {
      zh: "读到最后显示全部已读，收起时禁用内部焦点，重复收起不改计数。",
      en: "Show an empty state after the last message. Make closed content inert and preserve the count on collapse.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "实时收件箱需要按消息 ID 同步已读状态。",
    en: "Sync read state by message ID for a live inbox.",
  },
});
