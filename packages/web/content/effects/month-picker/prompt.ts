import { componentPrompt } from "../shared/component-prompt";
import { monthPickerSpec } from "./spec";
export const buildMonthPickerPrompt = componentPrompt(monthPickerSpec, {
  geometry: {
    zh: "用靛蓝色月标题和圆形选中标记，周末文字使用次要颜色。用 UTC 年月和月初星期排出 7 列 6 行。翻页时新月份沿对应方向移动 travel 像素，选中日期单独保存为 ISO 日期。月份标题换浅色底，实色留给选中日期。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Use an indigo month header, a circular selection, and muted weekend numbers. Use UTC month boundaries and the first weekday for a 7-by-6 grid. Slide the incoming month by travel pixels in the paging direction. Store the selected ISO date separately. Tint the month header and reserve solid color for the selected date. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "Tab 只进入日期区一次。左右键移动一天，上下键移动一周，PageUp 和 PageDown 翻月，短月停在月末。按 Enter 选中，更新 aria-pressed。",
      en: "Keep one date in the Tab order. Left and Right move a day, Up and Down move a week, and PageUp and PageDown change months. Clamp to the last available day. Enter selects the date and updates aria-pressed.",
    },
    {
      zh: "12 月前进到次年 1 月，空白格不可聚焦，翻月不改选中日期。",
      en: "Advance from December to January of the next year. Skip empty cells and preserve the selection when paging.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "日历不含时区换算和预约库存。",
    en: "The calendar omits time zone conversion and availability checks.",
  },
});
