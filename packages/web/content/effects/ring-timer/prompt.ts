import { componentPrompt } from "../shared/component-prompt";
import { ringTimerSpec } from "./spec";
export const buildRingTimerPrompt = componentPrompt(ringTimerSpec, {
  geometry: {
    zh: "以顶部为 60 分钟，顺时针将一圈映射到 60 分钟并按 step 取整。圆弧长度按剩余秒数除以 3600 计算。",
    en: "Map a clockwise turn to 60 minutes with 60 at the top. Round to step minutes. Divide remaining seconds by 3600 for the arc fraction.",
  },
  behavior: [
    {
      zh: "方向键按分钟步长调节，按空格触发中央按钮。",
      en: "Arrows change the time by the minute step. Space activates the center button.",
    },
    {
      zh: "松手重新设定并暂停，Escape 取消。用截止时间校正读数，离屏停更，卸载时清除定时器。",
      en: "Release to set and pause or press Escape to cancel. Track a deadline, suspend offscreen updates, and clear timers on teardown.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: { zh: "关闭页面后不提供到时提醒。", en: "There is no alert after the page closes." },
});
