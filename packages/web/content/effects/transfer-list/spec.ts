import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: transferListSpec, instructions } = interactiveSpec({
  slug: "transfer-list",
  component: "TransferList",
  category: "layout",
  input: "button",
  name: { zh: "双栏移选器", en: "Transfer List" },
  tagline: {
    zh: "选中条目并点箭头，条目移到另一栏",
    en: "Select rows and use the arrow to move them across",
  },
  description: {
    zh: "适用于分配成员和字段选择。按编号分配左右归属，移动完成后清除勾选。",
    en: "Use this for member assignment and field selection. Track the side by ID and clear checks after each transfer.",
  },
  tags: ["layout", "transfer", "columns"],
  params: [
    slider("gap", "栏间距", "Column gap", "px", 4, 20, 2, defaults.gap),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按编号分配左右归属，移动完成后清除勾选。",
    en: "Track the side by ID and clear checks after each transfer.",
  },
  boundary: {
    zh: "移出 2 项再退回 1 项，右侧只留 1 项。",
    en: "Send two and return one to leave one on the right.",
  },
});
