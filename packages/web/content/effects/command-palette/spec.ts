import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: commandPaletteSpec, instructions } = interactiveSpec({
  slug: "command-palette",
  component: "CommandPalette",
  category: "text",
  input: "field",
  name: { zh: "多状态命令面板", en: "Command Palette" },
  tagline: {
    zh: "输入关键词筛选命令，用方向键移动高亮并回车执行",
    en: "Filter commands and use arrow keys and Enter to run one",
  },
  description: {
    zh: "适用于快捷指令和工具检索。过滤后重置索引，方向键循环，Escape 清空。",
    en: "Use this for quick commands and tool search. Reset the index on filtering, wrap arrow navigation, and clear on Escape.",
  },
  tags: ["text", "command", "filter"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "过滤后重置索引，方向键循环，Escape 清空。",
    en: "Reset the index on filtering, wrap arrow navigation, and clear on Escape.",
  },
  boundary: { zh: "结果为 0 时回车不执行命令。", en: "Enter does nothing with zero matches." },
});
