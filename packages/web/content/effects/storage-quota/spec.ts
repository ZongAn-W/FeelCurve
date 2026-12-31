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
    zh: "适用于云盘用量和空间分配。三段按容量比例排布，可用量取总量减去两类用量。",
    en: "Use this for drive usage and space allocation. Size segments proportionally and subtract both used amounts for free space.",
  },
  tags: ["data", "chart", "storage"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "三段按容量比例排布，可用量取总量减去两类用量。",
    en: "Size segments proportionally and subtract both used amounts for free space.",
  },
  boundary: {
    zh: "总量 100GB，用掉 45GB 和 25GB 后剩 30GB。",
    en: "Using 45GB and 25GB out of 100GB leaves 30GB.",
  },
});
