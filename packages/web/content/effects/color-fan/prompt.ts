import { componentPrompt } from "../shared/component-prompt";
import { colorFanSpec } from "./spec";
export const buildColorFanPrompt = componentPrompt(colorFanSpec, {
  geometry: {
    zh: "cards 开启时用一枚按钮展开或收拢五张扑克牌，展开角度为 spread，收拢时相邻牌相差 2°，不显示色号。关闭时五个色块共用底部支点，第 i 张从 0 开始旋转 (i − 2) × spread / 4 度，选中后沿自身轴上移 16px。",
    en: "With cards on, toggle one button to fan out five playing cards across spread degrees or fold to 2° gaps. Hide the hex code. Otherwise pivot five swatches at the base. Rotate zero-based card i by (i − 2) × spread / 4 degrees and lift the selection 16px along its own axis.",
  },
  behavior: [
    {
      zh: "横滑按相对铆钉的角度预览，松手选色。点铆钉收放，点色号复制。Tab 逐张聚焦，空格选色，aria-pressed 仅有一项为真。",
      en: "Use the angle around the pin to preview on swipe and commit on release. Tap the pin to fold or reopen and the hex code to copy. Tab between swatches and select with Space. Exactly one aria-pressed value is true.",
    },
    {
      zh: "选色时同步更新色号和层级，重复选中同一色卡不叠加位移。",
      en: "For swatches, update the hex code and stacking order together. Repeated selection never adds displacement.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "色卡固定为五张，更多颜色适合网格。",
    en: "The fan holds five colors. Use a grid for larger sets.",
  },
});
