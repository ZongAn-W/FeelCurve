import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: folderTreeSpec, instructions } = interactiveSpec({
  slug: "folder-tree",
  component: "FolderTree",
  category: "layout",
  input: "button",
  name: { zh: "文件目录树", en: "Folder Tree" },
  tagline: {
    zh: "展开目录，点选文件让高亮移到对应行",
    en: "Open a folder and select a file to move the highlight",
  },
  description: {
    zh: "适用于素材目录和项目浏览。只在展开时开放子项焦点，保留选中文件。",
    en: "Use this for asset folders and project browsing. Expose child controls only while open and preserve the selection.",
  },
  tags: ["layout", "folder", "tree"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "只在展开时开放子项焦点，保留选中文件。文件左对齐，只给选中行加底色，保留缩进和树线。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Expose child controls only while open and preserve the selection. Left-align files, tint only the selection, and keep the indent and tree guide. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "选第 2 项后折叠再展开，选中状态保留。",
    en: "The second file stays selected after closing and reopening.",
  },
});
