import { componentPrompt } from "../shared/component-prompt";
import { rotatingWordSlotSpec } from "./spec";

export const buildRotatingWordSlotPrompt = componentPrompt(rotatingWordSlotSpec, {
  geometry: {
    zh: "词槽高 78px，宽占舞台约 208px，最多 count 个词循环，每个词占满槽宽并居中，动画期间不改变行高。",
    en: "Set the slot to 78px tall and about 208px wide across the stage. Cycle up to count centered words at full slot width and keep the line height fixed during motion.",
  },
  behavior: [
    {
      zh: "快速连续点按只切换一次暂停状态，组件卸载或页面隐藏时清除计时器，回到页面后不补播遗漏轮次。",
      en: "Rapid presses toggle once per press, timers clear on unmount or when the page hides, and missed rounds are not replayed on return.",
    },
    {
      zh: "词槽可聚焦，按 Enter 或空格切换暂停，aria-live=polite 在当前词变化后朗读一次，不让读屏读到隐藏词。",
      en: "Focus the slot, toggle with Enter and Space, announce each new word once through aria-live=polite, and hide offscreen words from screen readers.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不在轮换时朗读所有隐藏词，也不用定时器链补播离屏期间的轮次。示例只轮换不超过 12 个字符的拉丁词，不处理换行。",
    en: "The demo does not read all hidden words aloud and does not chain timers to replay rounds missed offscreen. The demo rotates Latin words up to 12 characters and does not wrap them.",
  },
});
