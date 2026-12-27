import { componentPrompt } from "../shared/component-prompt";
import { SWIPE_EXIT_MS, SWIPE_SPRING, SWIPE_WINDOW_MS } from "./constants";
import { swipeStackSpec } from "./spec";

export const buildSwipeStackPrompt = componentPrompt(swipeStackSpec, {
  geometry: {
    zh: "令 dx 为水平位移，p = min(1, |dx| / distance)。顶卡旋转 sign(dx) × p × angle。底边对齐，后层 i = 1, 2 从 (gap × i, scale^i) 随 p 线性过渡到上一层的位置和倍率。",
    en: "For horizontal displacement dx, let p = min(1, |dx| / distance). Rotate by sign(dx) × p × angle. Anchor at the bottom. Interpolate each rear layer i = 1, 2 from (gap × i, scale^i) to the previous layer as p goes from 0 to 1.",
  },
  behavior: [
    {
      zh: `捕获主指针，保留 pan-y。取松手前 ${SWIPE_WINDOW_MS}ms 内首尾样本计算 px/s。|dx| ≥ distance，或 |dx| ≥ 8px 且同向速度 ≥ velocity 时，向拖动方向飞出 ${SWIPE_EXIT_MS}ms，结束后循环补位。否则用刚度 ${SWIPE_SPRING}、质量 1 和 damping 回弹。`,
      en: `Capture the primary pointer and preserve pan-y. Compute px/s from the first and last samples within ${SWIPE_WINDOW_MS}ms of release. Exit in the drag direction over ${SWIPE_EXIT_MS}ms if |dx| ≥ distance or if |dx| ≥ 8px and speed in that direction reaches velocity. Cycle on completion. Otherwise return with stiffness ${SWIPE_SPRING}, unit mass, and damping.`,
    },
    {
      zh: "横向移动达到 5px 后忽略随后的点击。取消或失焦只复位。换卡期间忽略重复输入。原生按钮支持点击和方向键，role=status 播报当前卡片。减少动态效果时直接换卡。",
      en: "Suppress the click after moving at least 5px. Cancel or blur resets the drag. Ignore input during exit. Provide a native button and arrow keys, and announce the card with role=status. Switch instantly for reduced motion.",
    },
  ],
  avoid: {
    zh: "不要用整次拖动的平均速度，不要在离场完成前替换顶卡内容。",
    en: "Do not average speed over the entire gesture or swap the top content before exit completes.",
  },
});
