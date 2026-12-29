import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "trend-inspector";
export const trendInspectorSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "趋势图查数", en: "Trend Inspector" },
  tagline: {
    zh: "沿折线横拖，标记吸附到最近一天并显示读数",
    en: "Drag across the line to inspect the nearest daily value",
  },
  description: {
    zh: "在周报里逐日核对访问量。沿折线横拖，标记吸附到最近一天并显示读数。",
    en: "Inspect daily visits in a weekly report. Drag across the line to inspect the nearest daily value.",
  },
  stageHint: {
    zh: "沿折线横拖，或按左右方向键逐日查看",
    en: "Drag across the line or use arrow keys to inspect each day",
  },
  tags: ["chart", "tooltip", "七日趋势描线与查数", "chart"],
  params: [
    slider("radius", "标记半径", "Marker radius", "px", 3, 9, 1, defaults.radius),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("TrendInspector", slug, {
    zh: "越界停在首尾，松手选中，Escape 恢复按下前的日期。",
    en: "Clamp at both ends. Release to select or press Escape to restore the previous day.",
  }),
  sourcePath: "components/effects/TrendInspector.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从第 1 天移到第 2 天，读数从 34 变为 52，标记与折线相交。",
      "左右键按天移动，Home 和 End 跳到首尾，读出日期和数值。",
      "越界停在首尾，松手选中，Escape 恢复按下前的日期。",
      "标记半径调到 9px 后，第 1 天和第 7 天的圆点仍完整可见。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Move from day 1 to day 2. The value changes from 34 to 52 and the marker meets the line.",
      "Use arrows for daily steps and Home or End for the limits. Announce the day and value.",
      "Clamp at both ends. Release to select or press Escape to restore the previous day.",
      "At a radius of 9px, the dots for days 1 and 7 stay fully visible.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
