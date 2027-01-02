import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: splitSaveSpec, instructions } = interactiveSpec({
  slug: "split-save",
  component: "SplitSave",
  category: "pointer",
  input: "button",
  name: { zh: "分区保存按钮", en: "Split Save Button" },
  tagline: {
    zh: "点主键保存，展开箭头选择另存方式",
    en: "Save directly or open the arrow menu for other options",
  },
  description: {
    zh: "适用于文档保存和版本另存。主操作和菜单触发器分开，选择后收起并归还焦点。",
    en: "Use this for document saving and version copies. Separate the primary action from the menu trigger and restore focus after selection.",
  },
  tags: ["button", "save", "menu"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "主操作和菜单触发器分开，选择后收起并归还焦点。加高两个热区，保留保存键与下拉键之间的间隙。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Separate the primary action from the menu trigger and restore focus after selection. Make both targets taller and preserve the gap between Save and its menu. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "按 Escape 关闭菜单，保存次数不变。",
    en: "Escape dismisses the choices without incrementing saves.",
  },
});
