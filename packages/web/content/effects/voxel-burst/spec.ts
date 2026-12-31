import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: voxelBurstSpec, instructions } = interactiveSpec({
  slug: "voxel-burst",
  component: "VoxelBurst",
  category: "pointer",
  input: "button",
  name: { zh: "蓄力方块", en: "Voxel Burst" },
  tagline: {
    zh: "按住方块蓄力，等小方块散开再聚回原位",
    en: "Hold the cube to scatter its pieces and watch them reassemble",
  },
  description: {
    zh: "适合长按奖励和互动徽章。按住时方块收紧，进度环走满后，立方体沿各自的方向飞出，再拼回原来的形状。",
    en: "Use a hold gesture to unlock a reward or animate a badge. The cube contracts as the ring fills. Each block then flies outward and returns to its original position.",
  },
  tags: ["hold", "voxel", "burst"],
  params: [
    slider("holdMs", "蓄力时长", "Charge time", "ms", 400, 1600, 100, defaults.holdMs),
    slider("duration", "迸发时长", "Burst duration", "ms", 600, 2000, 100, defaults.duration),
  ],
  geometry: {
    zh: "将 5 × 5 × 5 个立方体投影到画布，按深度从远到近绘制可见面。按住指针、空格或回车满 holdMs 毫秒再触发。按 sin²(πt) 计算径向位移，t 在 duration 毫秒内从 0 增至 1。减少动态效果时保留计时，只切换静态状态。",
    en: "Project a 5 × 5 × 5 cube grid and draw visible faces from back to front. Hold the pointer, Space, or Enter for holdMs milliseconds. Scale radial displacement by sin²(πt) as t goes from 0 to 1 over duration milliseconds. Keep the timer and use static states for reduced motion.",
  },
  boundary: {
    zh: "提前松开、取消、失焦或按 Escape 均中止蓄力。一次长按只触发一次，离屏和卸载后停止绘制。",
    en: "Cancel charging on early release, cancellation, blur, or Escape. Trigger only once per hold. Stop drawing offscreen and on unmount.",
  },
});
