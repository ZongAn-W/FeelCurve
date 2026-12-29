import { componentPrompt } from "../shared/component-prompt";
import { expandableStatusPillSpec } from "./spec";
export const buildExpandableStatusPillPrompt = componentPrompt(expandableStatusPillSpec, {
  geometry: {
    zh: "从 148×48px 展开到 width × 142px。按消息索引展示下一条，未读数为消息总数减去已读数。",
    en: "Expand from 148×48px to width × 142px. Advance the message index and subtract it from the total for the unread count.",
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
