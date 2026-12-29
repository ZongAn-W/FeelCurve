import { componentPrompt } from "../shared/component-prompt";
import { expandableCardSpec } from "./spec";
export const buildExpandableCardPrompt = componentPrompt(expandableCardSpec, {
  geometry: {
    zh: "卡片保持 156px 高，宽度从 146px 过渡到 width。封面从 128×102px 变为 84×138px，标题移到右栏并淡入简介。",
    en: "Keep the card 156px high and widen from 146px to width. Resize the cover from 128×102px to 84×138px. Shift the title right and fade in the summary.",
  },
  behavior: [
    {
      zh: "Enter 或空格切换展开状态，aria-expanded 同步。",
      en: "Enter or Space toggles the card and updates aria-expanded.",
    },
    {
      zh: "复用同一封面和标题节点，收起后简介从辅助技术中隐藏。",
      en: "Reuse the cover and title nodes. Hide the collapsed description from assistive technology.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "卡片本身是按钮，内部不应再放链接。",
    en: "The card is a button. Keep links outside it.",
  },
});
