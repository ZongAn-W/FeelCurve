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
    zh: "适用于访问统计和能耗汇总。六根柱共用固定上限，合计取当前数组之和。",
    en: "Use this for visit reports and energy totals. Use a fixed maximum for six bars and sum the active series.",
  },
  tags: ["data", "chart", "period"],
  params: [
    slider("height", "柱高上限", "Maximum height", "px", 42, 80, 2, defaults.height),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "六根柱共用固定上限，合计取当前数组之和。",
    en: "Use a fixed maximum for six bars and sum the active series.",
  },
  boundary: { zh: "切回第 1 组恢复原先的 21。", en: "Returning to the first series restores 21." },
});
