import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: periodBarsSpec, instructions } = interactiveSpec({
  slug: "period-bars",
  component: "PeriodBars",
  category: "layout",
  input: "button",
  name: { zh: "周期柱状图", en: "Period Bars" },
  tagline: {
    zh: "切换周期，柱高和合计一起更新",
    en: "Switch periods to resize the bars and update the total",
  },
  description: {
    zh: "按日、周或月比较六段用电量，点按柱子可保留高亮。",
    en: "Compare six days, weeks, or months of energy use. Select a bar to keep it highlighted.",
  },
  tags: ["data", "chart", "period"],
  params: [
    slider("height", "柱高上限", "Maximum height", "px", 42, 80, 2, defaults.height),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "以 9 kWh 对应 height 像素。每根柱上方显示用量，下方显示时段。切换周期时重新计算合计并突出峰值。悬停或聚焦可预览，移出后恢复选择。周期切换条用色块标记选项，保留图表基线。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Scale 9 kWh to height pixels. Show values above each bar and period labels below. Recompute the sum and highlight the peak on period changes. Preview on hover or focus, then return to the selection. Mark the period with a moving fill and retain the chart baseline. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: { zh: "切回第 1 组恢复原先的 21。", en: "Returning to the first series restores 21." },
});
