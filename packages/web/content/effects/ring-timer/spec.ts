import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "ring-timer";
export const ringTimerSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "环形计时器", en: "Ring Timer" },
  tagline: {
    zh: "转动外圈设定时长，按中央按钮开始或暂停",
    en: "Turn the dial to set a timer and press the center to start or pause",
  },
  description: {
    zh: "给专注工作安排一段倒计时。转动外圈设定时长，按中央按钮开始或暂停。",
    en: "Set a countdown for focused work. Turn the dial to set a timer and press the center to start or pause.",
  },
  stageHint: {
    zh: "拖动外圈设定分钟数，点按中间开始或暂停",
    en: "Drag the ring to set minutes, then start or pause in the center",
  },
  tags: ["countdown", "focus", "环形计时器", "timer"],
  params: [
    slider("step", "分钟步长", "Minute step", "min", 1, 5, 1, defaults.step),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("RingTimer", slug, {
    zh: "拖过圆心保留上一个刻度，松手设定并暂停，Escape 取消。按截止时间更新秒数，暂停时保留剩余毫秒，离屏停更，卸载时清除定时器。",
    en: "Hold the last dial setting across the center. Release to set and pause or press Escape to cancel. Update from a deadline, preserve milliseconds on pause, suspend offscreen updates, and clear timers on teardown.",
  }),
  sourcePath: "components/effects/RingTimer.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从 25 分钟下调到 20，启动 1 秒显示 19:59，暂停后读数不变。",
      "方向键按分钟步长调节，按空格触发中央按钮。",
      "拖过圆心保留上一个刻度，松手设定并暂停，Escape 取消。按截止时间更新秒数，暂停时保留剩余毫秒，离屏停更，卸载时清除定时器。",
      "步长设为 1 分钟，暂停在 25:00 时按一次左键，显示 24:00。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Reduce 25 minutes to 20 and start. After one second, pause at 19:59 and check that the time holds.",
      "Arrows change the time by the minute step. Space activates the center button.",
      "Hold the last dial setting across the center. Release to set and pause or press Escape to cancel. Update from a deadline, preserve milliseconds on pause, suspend offscreen updates, and clear timers on teardown.",
      "With a one-minute step and the timer paused at 25:00, press Left to get 24:00.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
