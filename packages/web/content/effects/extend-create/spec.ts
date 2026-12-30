import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: extendCreateSpec, instructions } = interactiveSpec({
  slug: "extend-create",
  component: "ExtendCreate",
  category: "pointer",
  input: "button",
  name: { zh: "伸展新建键", en: "Extend to Create" },
  tagline: {
    zh: "先点加号展开文字，再点一次新增条目",
    en: "Expand the plus label and press again to add an item",
  },
  description: {
    zh: "适用于新建笔记和添加条目。区分展开与提交两步，完成后恢复圆形。",
    en: "Use this for new notes and adding entries. Separate expansion from submission and return to a circle after creating.",
  },
  tags: ["button", "create", "expand"],
  params: [
    slider("width", "展开宽度", "Expanded width", "px", 120, 200, 10, defaults.width),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "区分展开与提交两步，完成后恢复圆形。",
    en: "Separate expansion from submission and return to a circle after creating.",
  },
  boundary: {
    zh: "按 1 次不新增，按 2 次只新增 1 项。",
    en: "One press adds nothing and two add one item.",
  },
});
