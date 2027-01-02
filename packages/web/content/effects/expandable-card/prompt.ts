import { componentPrompt } from "../shared/component-prompt";
import { expandableCardSpec } from "./spec";
export const buildExpandableCardPrompt = componentPrompt(expandableCardSpec, {
  geometry: {
    zh: "卡片保持 156px 高，宽度从 148px 过渡到 width。封面从 128×102px 变为 84×136px，标题移到右栏并淡入简介。调整封面留白和标题位置，展开键用明度差区分。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Keep the card 156px high and widen from 148px to width. Resize the cover from 128×102px to 84×136px. Shift the title right and fade in the summary. Inset the cover, align the title, and give the expand key a contrasting fill. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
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
