import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: foldingBreadcrumbSpec, instructions } = interactiveSpec({
  slug: "folding-breadcrumb",
  component: "FoldingBreadcrumb",
  category: "layout",
  input: "button",
  name: { zh: "折叠面包屑", en: "Folding Breadcrumb" },
  tagline: {
    zh: "点开省略号，选择上级目录让路径缩短",
    en: "Expand the hidden path and choose a parent to shorten it",
  },
  description: {
    zh: "适用于文件定位和层级回退。折叠中间两级，按所选索引截断路径。",
    en: "Use this for file navigation and parent navigation. Collapse the two middle levels and trim the path at the chosen index.",
  },
  tags: ["layout", "path", "navigation"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "折叠中间两级，按所选索引截断路径。",
    en: "Collapse the two middle levels and trim the path at the chosen index.",
  },
  boundary: { zh: "展开后按 Escape 保留全部 4 级。", en: "Escape keeps all four levels intact." },
});
