import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: storageQuotaSpec, instructions } = interactiveSpec({
  slug: "storage-quota",
  component: "StorageQuota",
  category: "layout",
  input: "button",
  name: { zh: "分段存储配额", en: "Storage Quota" },
  tagline: {
    zh: "点容量图例，对应色段抬起并显示占用",
    en: "Pick a legend item to lift its segment and show usage",
  },
  description: {
    zh: "选择图片或文稿，每次增减 5GB。可用空间随之更新，点复位按钮恢复初始分配。",
    en: "Select photos or documents and change usage in 5GB steps. Free space updates as you go. Reset restores the original allocation.",
  },
  tags: ["data", "chart", "storage"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "总容量 100GB，初始图片 45GB、文稿 25GB。剩余量实时计算。每次调整 5GB，限制在零和剩余容量内。三段同时变宽或变窄，选中段上移 lift 像素。移除容量条的纹理和内描边，保留分段与图例对应色。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Start with 45GB of photos and 25GB of documents out of 100GB. Derive free space, change usage in 5GB steps, and prevent negative values and overflow. Resize segments together and lift the selection by lift pixels. Remove stripes and inset strokes from storage segments and match each fill to its legend key. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "总量 100GB，用掉 45GB 和 25GB 后剩 30GB。",
    en: "Using 45GB and 25GB out of 100GB leaves 30GB.",
  },
});
