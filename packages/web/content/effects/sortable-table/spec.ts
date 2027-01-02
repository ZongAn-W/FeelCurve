import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: sortableTableSpec, instructions } = interactiveSpec({
  slug: "sortable-table",
  component: "SortableTable",
  category: "layout",
  input: "button",
  name: { zh: "表格排序换位", en: "Sortable Table" },
  tagline: {
    zh: "点列表头，整行滑到新的排名",
    en: "Press a column heading to slide rows into rank order",
  },
  description: {
    zh: "适用于库存排序和销量排行。按数值排序，用稳定的行标识计算纵向位移。",
    en: "Use this for inventory sorting and sales rankings. Sort numerically and compute vertical offsets by stable row ID.",
  },
  tags: ["list", "sort", "table"],
  params: [
    slider("radius", "圆角半径", "Corner radius", "px", 2, 14, 2, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按数值排序，用稳定的行标识计算纵向位移。表头和数字共用列宽，仅高亮排序列标题，保留方向箭头。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Sort numerically and compute vertical offsets by stable row ID. Align headers with the values, tint the active header, and keep the direction arrow. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "同一表头点 2 次后顺序反转。",
    en: "Two presses on one heading reverse the order.",
  },
});
