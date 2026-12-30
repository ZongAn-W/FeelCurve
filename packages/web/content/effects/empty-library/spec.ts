import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: emptyLibrarySpec, instructions } = interactiveSpec({
  slug: "empty-library",
  component: "EmptyLibrary",
  category: "layout",
  input: "button",
  name: { zh: "空档案引导", en: "Empty Library" },
  tagline: {
    zh: "载入示例，空文件夹展开成两份档案",
    en: "Load samples to unfold an empty folder into two records",
  },
  description: {
    zh: "适用于空白项目和示例导入。在空状态和两份示例间切换，保留同一操作入口。",
    en: "Use this for empty projects and sample imports. Toggle between empty and two samples while retaining the action control.",
  },
  tags: ["layout", "archive", "empty"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "在空状态和两份示例间切换，保留同一操作入口。",
    en: "Toggle between empty and two samples while retaining the action control.",
  },
  boundary: {
    zh: "载入再清空后条数从 2 回到 0。",
    en: "Loading and clearing takes the count from two back to zero.",
  },
});
