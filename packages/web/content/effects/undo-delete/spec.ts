import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: undoDeleteSpec, instructions } = interactiveSpec({
  slug: "undo-delete",
  component: "UndoDelete",
  category: "layout",
  input: "button",
  name: { zh: "可撤销删除", en: "Undo Delete" },
  tagline: {
    zh: "删除时条目滑出收起，点按撤销后在原位恢复",
    en: "Delete to slide out a row and collapse it, then undo to restore it in place",
  },
  description: {
    zh: "适用于草稿清理和文件移除。条目向左滑出 travel 像素并收起行高，保留原索引和内容。",
    en: "Use this for note cleanup and file removal. Slide left by travel pixels and collapse the row while retaining its index and content.",
  },
  tags: ["list", "undo", "restore"],
  params: [
    slider("travel", "滑出距离", "Exit distance", "px", 12, 72, 6, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "面板和按钮不加边框。删除用柔和的红色底，撤销用青绿色底。条目向左滑出 travel 像素并收起行高，保留原索引和内容。",
    en: "Use a borderless panel with a muted red fill for Delete and a teal fill for Undo. Slide left by travel pixels and collapse the row while retaining its index and content.",
  },
  boundary: {
    zh: "仅修改演示列表，撤销不会插入重复条目。",
    en: "Change only the demo list and never duplicate the restored row.",
  },
});
