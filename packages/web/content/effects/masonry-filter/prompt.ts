import { componentPrompt } from "../shared/component-prompt";
import { masonryFilterSpec } from "./spec";

export const buildMasonryFilterPrompt = componentPrompt(masonryFilterSpec, {
  geometry: {
    zh: "最多显示 items 张卡片，间距为 gap。九张以内分三列，超过九张分四列，卡片高低交错，分类标签始终在同一行。",
    en: "Use up to items cards with alternating heights and gap pixels between them. Use three columns for up to nine cards and four for larger sets. Keep the filters on one row.",
  },
  behavior: [
    {
      zh: "快速连续切换分类时只保留最新分类的结果，离场卡片不重新出现或占用点击区域。",
      en: "With rapid category switches only the latest result remains, and exiting cards do not reappear or capture clicks.",
    },
    {
      zh: "分类标签使用按钮并标明选中状态，Tab 可聚焦全部标签，Enter 或空格触发筛选，卡片文案仍按顺序可读。",
      en: "Use buttons with a selected state for categories, make all reachable by Tab, filter with Enter or Space, and keep card copy readable in order.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不在重排时留下不可见的占位坑位，也不给离场卡片保留点击区域。示例卡片仅显示本地标题与编号，不请求远程缩略图。",
    en: "The demo leaves no invisible layout holes and keeps no hit area for exiting cards. The demo cards show local titles and numbers only and request no remote thumbnails.",
  },
});
