import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: statusBadgesSpec, instructions } = interactiveSpec({
  slug: "status-badges",
  component: "StatusBadges",
  category: "layout",
  input: "button",
  name: { zh: "状态徽标切换", en: "Status Badges" },
  tagline: {
    zh: "点选徽标，状态点和下一步提示一起切换",
    en: "Choose a badge to change the dot and next action",
  },
  description: {
    zh: "适用于稿件审核和工单进度。用同一个索引更新状态色和处理建议。",
    en: "Use this for editorial review and ticket tracking. Use one index for the status color and the suggested action.",
  },
  tags: ["list", "status", "badge"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "用同一个索引更新状态色和处理建议。",
    en: "Use one index for the status color and the suggested action.",
  },
  boundary: {
    zh: "连点第 2 项两次仍显示复核建议。",
    en: "Selecting the second badge twice keeps the review advice.",
  },
});
