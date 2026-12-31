import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: dateRangePickerSpec, instructions } = interactiveSpec({
  slug: "date-range-picker",
  component: "DateRangePicker",
  category: "layout",
  input: "button",
  name: { zh: "日期区间选择", en: "Date Range Picker" },
  tagline: { zh: "依次点两个日期，色带连起首尾", en: "Pick two dates to connect them with a band" },
  description: {
    zh: "适用于酒店预订和报表日期。将两端排序，天数等于差值加一。",
    en: "Use this for hotel stays and report dates. Sort the endpoints and add one to their difference for an inclusive count.",
  },
  tags: ["layout", "calendar", "interval"],
  params: [
    slider("radius", "圆角半径", "Corner radius", "px", 2, 14, 2, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "将两端排序，天数等于差值加一。",
    en: "Sort the endpoints and add one to their difference for an inclusive count.",
  },
  boundary: { zh: "先点 7 日再点 3 日仍选中 5 天。", en: "Picking 7 then 3 selects five days." },
});
