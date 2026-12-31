import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "month-picker";
export const monthPickerSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "翻月日历", en: "Month Picker" },
  tagline: {
    zh: "点箭头翻月，选中的日期在返回时重新亮起",
    en: "Page through months and return to the highlighted date",
  },
  description: {
    zh: "预约日期时可以先浏览下个月的空档。点箭头翻月，选中的日期在返回时重新亮起。",
    en: "Browse next month before choosing an appointment date. Page through months and return to the highlighted date.",
  },
  stageHint: {
    zh: "点选日期，用左右箭头翻月",
    en: "Choose a date and use the buttons to change months",
  },
  tags: ["calendar", "dates", "月历"],
  params: [
    slider("travel", "翻月距离", "Slide distance", "px", 8, 48, 4, defaults.travel),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("MonthPicker", slug, {
    zh: "12 月前进到次年 1 月，空白格不可聚焦，翻月不改选中日期。",
    en: "Advance from December to January of the next year. Skip empty cells and preserve the selection when paging.",
  }),
  sourcePath: "components/effects/MonthPicker.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从 2024 年 2 月 29 日前进 1 个月，再返回，闰日仍被选中。",
      "Tab 只进入日期区一次。左右键移动一天，上下键移动一周，PageUp 和 PageDown 翻月，短月停在月末。按 Enter 选中，更新 aria-pressed。",
      "12 月前进到次年 1 月，空白格不可聚焦，翻月不改选中日期。",
      "2025 年 2 月只有 28 个可选日期，之后的空白格无法点击。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Advance one month from February 29, 2024, and return. Leap day stays selected.",
      "Keep one date in the Tab order. Left and Right move a day, Up and Down move a week, and PageUp and PageDown change months. Clamp to the last available day. Enter selects the date and updates aria-pressed.",
      "Advance from December to January of the next year. Skip empty cells and preserve the selection when paging.",
      "February 2025 has 28 selectable dates. Empty cells cannot be clicked.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
