import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const cursorTrailSpec: EffectSpec = {
  slug: "cursor-trail",
  status: "live",
  category: "pointer",
  name: {
  zh: "指针粒子拖尾",
  en: "Pointer Particle Trail",
},
  tagline: {
  zh: "指针划过舞台留下渐隐的小点，停下后粒子逐个淡出",
  en: "Move the pointer across the stage to leave small fading dots that vanish once it stops",
},
  stageHint: {
  zh: "在舞台上快速移动指针",
  en: "Sweep the pointer across the stage",
},
  description: {
  zh: "用于建立轻量的手感和演示反馈。粒子按时间回收，位置跟随上一次指针事件，离开舞台后只衰减剩余点，不替换系统光标。",
  en: "For lightweight tactile input feedback. Particles recycle by age and follow the latest pointer event. After the pointer leaves, only remaining dots fade. The system cursor stays in place.",
},
  tags: ["cursor", "trail", "particles", "pointer"],
  params: [
    slider("count", "粒子数量", "Particle count", "", 8, 24, 2, 14),
    slider("size", "粒子直径", "Dot size", "px", 2, 6, 1, 4),
    slider("life", "存活时长", "Particle life", "ms", 300, 900, 100, 600),
  ],
  stacks: interactionStacks("CursorTrail", "cursor-trail", {
    zh: "拖尾层标记 aria-hidden，舞台不拦截 Tab 焦点，键盘操作页面元素不受影响。指针离开舞台后停止生成新点且剩余粒子自然消失，重复进入不会形成残留堆叠。",
    en: "Mark the trail layer aria-hidden, keep the stage out of the tab order, and leave keyboard focus on page controls. After the pointer leaves, no new dots appear and remaining ones fade, with no buildup on re-entry.",
  }),
  sourcePath: "components/effects/CursorTrail.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在舞台上快速移动指针，指针路径上留下连续小点，移动越快间距越大，停下后在 life 内逐个淡出。",
      "指针离开舞台后停止生成新点且剩余粒子自然消失，重复进入不会形成残留堆叠。",
      "拖尾层标记 aria-hidden，舞台不拦截 Tab 焦点，键盘操作页面元素不受影响。",
      "把 count 设为 24、life 设为 900ms 时同时存在的粒子不超过 24 个，圆角边缘外没有可见点。",
      "在舞台上快速移动指针后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，指针路径上留下连续小点，移动越快间距越大，停下后在 life 内逐个淡出。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Sweep the pointer across the stage: dots trail along the path with wider spacing at higher speed, then each fades within life after movement stops.",
      "After the pointer leaves, no new dots appear and remaining ones fade, with no buildup on re-entry.",
      "Mark the trail layer aria-hidden, keep the stage out of the tab order, and leave keyboard focus on page controls.",
      "At 24 dots and 900ms life, no more than 24 exist at once and none render outside the rounded edge.",
      "Repeat the action quickly after sweep the pointer across the stage. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and dots trail along the path with wider spacing at higher speed, then each fades within life after movement stops.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
