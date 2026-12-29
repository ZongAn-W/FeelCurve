import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const confettiBurstSpec: EffectSpec = {
  slug: "confetti-burst",
  status: "live",
  category: "pointer",
  name: {
  zh: "彩纸爆发",
  en: "Confetti Burst",
},
  tagline: {
  zh: "点按按钮从舞台中心喷出彩纸，受重力下落并在落地前淡出",
  en: "Press the button to launch confetti from the stage center, then watch pieces fall and fade",
},
  stageHint: {
  zh: "点按带有庆祝文案的按钮",
  en: "Press the celebration button",
},
  description: {
  zh: "用于提交成功和庆祝时刻。每次点按生成一批带旋转的纸片，达到上限时回收最旧纸片，舞台画布裁切所有碎片。",
  en: "For successful submits and celebrations. Each press spawns rotating paper strips at a capped total, recycling the oldest, and the stage canvas clips every piece.",
},
  tags: ["confetti", "particles", "canvas", "burst"],
  params: [
    slider("count", "彩纸数量", "Piece count", "", 20, 60, 2, 36),
    slider("spread", "散开范围", "Spread", "px", 80, 180, 10, 120),
    slider("life", "存活时长", "Piece life", "ms", 600, 1400, 100, 1000),
  ],
  stacks: interactionStacks("ConfettiBurst", "confetti-burst", {
    zh: "按钮保持原生可聚焦，Enter 和空格都能触发，彩纸画布标记 aria-hidden 并由状态文字说明已发射。连续快速点按会合并发射批次，同时存活纸片不超过 count，卸载或离开视口时停止帧循环。",
    en: "Keep the button focusable with Enter and Space, mark the canvas aria-hidden, and confirm the burst through a status label. Rapid presses merge bursts, living pieces never exceed count, and the loop stops on unmount or when offscreen.",
  }),
  sourcePath: "components/effects/ConfettiBurst.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按带有庆祝文案的按钮，一批彩纸向上喷出后向两边散开并下落，在 life 内旋转淡出。",
      "连续快速点按会合并发射批次，同时存活纸片不超过 count，卸载或离开视口时停止帧循环。",
      "按钮保持原生可聚焦，Enter 和空格都能触发，彩纸画布标记 aria-hidden 并由状态文字说明已发射。",
      "把 count 设为 60、spread 设为 180px、life 设为 1400ms 时，纸片不越出画布裁切，减少动态效果时不播放飞散动画。",
      "点按带有庆祝文案的按钮后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，一批彩纸向上喷出后向两边散开并下落，在 life 内旋转淡出。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the celebration button: a batch shoots up, fans outward, falls, and fades within life while rotating.",
      "Rapid presses merge bursts, living pieces never exceed count, and the loop stops on unmount or when offscreen.",
      "Keep the button focusable with Enter and Space, mark the canvas aria-hidden, and confirm the burst through a status label.",
      "At 60 pieces, 180px spread, and 1400ms life, pieces stay inside the canvas clip, and reduced motion skips the flight.",
      "Repeat the action quickly after press the celebration button. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and a batch shoots up, fans outward, falls, and fades within life while rotating.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
