import { componentPrompt } from "../shared/component-prompt";
import { splitFlapBoardSpec } from "./spec";

export const buildSplitFlapBoardPrompt = componentPrompt(splitFlapBoardSpec, {
  geometry: {
    zh: "每格高 58px，chars 格平分可用宽度，整行居中，翻片以水平中线为轴，每个字符延迟 stagger 毫秒开始。",
    en: "Center a row of chars tiles, each 58px tall and equally wide. Hinges sit on the horizontal midline, and each tile starts stagger milliseconds after the previous one.",
  },
  behavior: [
    {
      zh: "连续点按时以最新短句为目标，进行中的字符从当前角度继续，不叠加旧翻转层。",
      en: "Rapid presses target the newest phrase, each tile continues from its current angle, and old flip layers never stack.",
    },
    {
      zh: "面板可聚焦，Enter 和空格切换短句，完整短句通过 aria-live=polite 朗读一次。",
      en: "Make the board focusable, switch with Enter and Space, and announce each full phrase once through aria-live=polite.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不依赖图片字牌，也不在翻转过程中更改整行占位宽度。示例只显示六格拉丁字符，不处理中文或更长句子。",
    en: "The demo needs no image tiles and keeps the row's reserved width fixed during a flip. The demo shows six Latin tiles and does not handle Chinese or longer lines.",
  },
});
