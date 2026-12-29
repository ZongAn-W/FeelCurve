import { componentPrompt } from "../shared/component-prompt";
import { flipCardRevealSpec } from "./spec";

export const buildFlipCardRevealPrompt = componentPrompt(flipCardRevealSpec, {
  geometry: {
    zh: "卡片约 300×170px，翻转轴为垂直中线，透视距离 perspective，翻起时上移 lift 像素后回落，背面层预旋转 180° 以保持文字正向。",
    en: "Use a card of about 300×170px around a vertical center axis with perspective as its depth. Lift by lift pixels mid-turn and come back down. Pre-rotate the back layer 180 degrees so its text reads upright.",
  },
  behavior: [
    {
      zh: "翻转中再次点按或按 Escape 时，从当前角度转向最新一面，不跳回起点或出现两面重叠。",
      en: "Tapping again mid-turn or pressing Escape turns from the current angle toward the newest face without jumping back or overlapping faces.",
    },
    {
      zh: "卡片用按钮语义承载，Enter 与空格可翻转，用说明文字标明当前面或同步 aria-pressed。",
      en: "Use button semantics, flip with Enter and Space, and indicate the current face through a label or aria-pressed.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不把两面同时暴露给辅助技术，也不在翻转中改变卡片布局高度。示例使用两段本地文案，不加载头像或外部素材。",
    en: "The demo does not expose both faces to assistive tech and keeps declared card height unchanged during flips. The demo uses two local text blocks and loads no portraits or external assets.",
  },
});
