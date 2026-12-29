import { componentPrompt } from "../shared/component-prompt";
import { monthPickerSpec } from "./spec";
export const buildMonthPickerPrompt = componentPrompt(monthPickerSpec, {
  geometry: {
    zh: "用 UTC 年月和月初星期排出 7 列 6 行。翻页时新月份沿对应方向移动 travel 像素，选中日期单独保存为 ISO 日期。",
    en: "Use UTC month boundaries and the first weekday for a 7-by-6 grid. Slide the incoming month by travel pixels in the paging direction. Store the selected ISO date separately.",
  },
  behavior: [
    {
      zh: "Tab 到日期按钮后按 Enter 选择，aria-pressed 标记完整日期。",
      en: "Tab to a date and press Enter. Mark the full date with aria-pressed.",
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
