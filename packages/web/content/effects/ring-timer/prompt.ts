import { componentPrompt } from "../shared/component-prompt";
import { ringTimerSpec } from "./spec";
export const buildRingTimerPrompt = componentPrompt(ringTimerSpec, {
  geometry: {
    zh: "绘制 60 个刻度，每 5 格加长一次。蓝绿色进度弧的末端用圆点标记。以顶部为 60 分钟，顺时针将一圈映射到 60 分钟并按 step 取整。圆弧长度按剩余秒数除以 3600 计算。",
    en: "Draw 60 ticks with a longer mark every five minutes. Place a dot at the tip of the blue-to-teal arc. Map a clockwise turn to 60 minutes with 60 at the top. Round to step minutes. Divide remaining seconds by 3600 for the arc fraction.",
  },
  behavior: [
    {
      zh: "方向键按分钟步长调节，按空格触发中央按钮。",
      en: "Arrows change the time by the minute step. Space activates the center button.",
    },
    {
      zh: "拖过圆心保留上一个刻度，松手设定并暂停，Escape 取消。按截止时间更新秒数，暂停时保留剩余毫秒，离屏停更，卸载时清除定时器。",
      en: "Hold the last dial setting across the center. Release to set and pause or press Escape to cancel. Update from a deadline, preserve milliseconds on pause, suspend offscreen updates, and clear timers on teardown.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: { zh: "关闭页面后不提供到时提醒。", en: "There is no alert after the page closes." },
});
