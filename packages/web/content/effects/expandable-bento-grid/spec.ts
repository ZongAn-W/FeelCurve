import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: expandableBentoGridSpec, instructions } = interactiveSpec({
  slug: "expandable-bento-grid",
  component: "ExpandableBentoGrid",
  category: "layout",
  input: "button",
  name: { zh: "Bento 网格展开", en: "Expandable Bento Grid" },
  tagline: {
    zh: "点按区块放大所在行列，再点一次还原",
    en: "Tap a tile to enlarge its row and column, then tap again to reset",
  },
  description: {
    zh: "适用于数据概览和作品网格。在两行两列网格中把选中行和列的权重从 1 调到 ratio。",
    en: "Use this for dashboard summaries and portfolio grids. Change the selected row and column from one fraction to ratio fractions in a two-by-two grid.",
  },
  tags: ["grid", "expand", "tiles"],
  params: [
    slider("ratio", "展开权重", "Expansion ratio", "x", 2, 5, 1, defaults.ratio),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "在两行两列网格中把选中行和列的权重从 1 调到 ratio。",
    en: "Change the selected row and column from one fraction to ratio fractions in a two-by-two grid.",
  },
  boundary: {
    zh: "只允许一个区块展开，其他区块仍可直接选择。",
    en: "Expand only one tile and keep the others selectable.",
  },
});
