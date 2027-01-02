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
    zh: "选择一段连续日期，支持跨周、跨月和反向选择。天数包含首尾两天。",
    en: "Select dates across weeks and months in either order. Count both endpoints.",
  },
  tags: ["layout", "calendar", "interval"],
  params: [
    slider("radius", "圆角半径", "Corner radius", "px", 2, 14, 2, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "示例按周一开始排列 1 月 25 日至 2 月 7 日。第一次点按设起点，悬停或用方向键预览，第二次点按按先后排序，分两行绘制选区。Escape 恢复上次选择。加宽日历内边距，保留区间色带和两个端点。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Show January 25 through February 7 starting on Monday. Pick an anchor, preview with hover or arrow keys, and sort the endpoints on the second press. Draw a band per week. Escape restores the saved range. Inset the calendar and preserve the range band and both endpoints. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: { zh: "先点 7 日再点 3 日仍选中 5 天。", en: "Picking 7 then 3 selects five days." },
});
