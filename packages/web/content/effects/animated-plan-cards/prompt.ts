import { componentPrompt } from "../shared/component-prompt";
import { animatedPlanCardsSpec } from "./spec";

export const buildAnimatedPlanCardsPrompt = componentPrompt(animatedPlanCardsSpec, {
  geometry: {
    zh: "套餐卡片排成一行，间距 6px。未选中时高 112px，选中后宽度权重从 1 增至 1.55，高度增至 154px，上移 lift 像素并显示对勾和三项权益。未选项用中性底，选中项用紫色填充、放大和对勾。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Place the plans in one row with 6px gaps. Increase the selected card’s flex-grow from 1 to 1.55 and its height from 112px to 154px. Lift it by lift pixels and reveal a check and three benefits. Use neutral inactive cards and a larger violet fill and checkmark for the selected plan. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "动画进行中连续点选不同卡片时以最后选择为准，不出现两张同时展开或高度叠加。",
      en: "Rapid picks settle on the latest card with never two cards expanded or stacked heights.",
    },
    {
      zh: "每张卡片使用原生单选项或带 role=radio 的可聚焦元素，方向键与空格切换，aria-checked 与名称同步。",
      en: "Use native radios or focusable role=radio cards, switch with arrows and Space, and keep aria-checked synced with names.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不在切换选中时改变外层容器高度，也不让未选中的权益抢占焦点。示例只维护本地选中档位，不显示价格结算或发起支付。",
    en: "The demo never changes outer container height on selection and keeps hidden benefits out of the focus order. The demo tracks a local selected plan only and does not process payment.",
  },
});
