import { componentPrompt } from "../shared/component-prompt";
import { expandingSearchSpec } from "./spec";
export const buildExpandingSearchPrompt = componentPrompt(expandingSearchSpec, {
  geometry: {
    zh: "外壳从 56px 展开到 width，最大宽度受容器限制。保持同一个搜索输入节点，打开时立即聚焦。胶囊聚焦时只显示一圈轮廓，右侧只留一个关闭键。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Expand from 56px to width within the container. Keep a single search input mounted and focus it as soon as it opens. Show one focus outline around the search pill and one close button. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "Enter 通过回调提交关键词，输入法组字期间不提交。",
      en: "Send the query through a callback on Enter. Skip submission during IME composition.",
    },
    {
      zh: "关闭按钮和 Escape 清空文本，收起后输入框退出 Tab 顺序。",
      en: "The close button and Escape clear text. Remove the collapsed field from the tab order.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "示例只处理输入，结果列表由调用方提供。",
    en: "The demo handles input only. Supply search results in the host app.",
  },
});
