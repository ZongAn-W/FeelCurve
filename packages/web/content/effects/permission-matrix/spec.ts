import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: permissionMatrixSpec, instructions } = interactiveSpec({
  slug: "permission-matrix",
  component: "PermissionMatrix",
  category: "pointer",
  input: "button",
  name: { zh: "权限矩阵", en: "Permission Matrix" },
  tagline: {
    zh: "逐格勾选或整列切换，统计数字同步变化",
    en: "Toggle a cell or an entire column to update the total",
  },
  description: {
    zh: "适用于角色配置和协作授权。用二乘二布尔矩阵模拟权限，整列全选时再点清空。",
    en: "Use this for role settings and sharing controls. Model access with a two-by-two boolean grid and clear a full column on repeat.",
  },
  tags: ["button", "permissions", "matrix"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "用二乘二布尔矩阵模拟权限，整列全选时再点清空。",
    en: "Model access with a two-by-two boolean grid and clear a full column on repeat.",
  },
  boundary: {
    zh: "空列点 1 次增加 2 项，再点回到 0。",
    en: "An empty column adds two grants and a second press returns to zero.",
  },
});
