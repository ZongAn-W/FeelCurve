import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const particleNetworkSpec: EffectSpec = {
  slug: "particle-network",
  status: "live",
  category: "layout",
  name: {
  zh: "粒子连线背景",
  en: "Particle Network",
},
  tagline: {
  zh: "粒子在画布中漂移，靠近的粒子自动连线，指针经过时轻轻推开",
  en: "Particles drift across the canvas, nearby points connect, and a passing pointer nudges them aside",
},
  stageHint: {
  zh: "把指针移入画布并靠近粒子",
  en: "Move the pointer into the canvas near particles",
},
  description: {
  zh: "用于科技主题的背景。任意两颗粒子只在 linkDistance 内画线，指针靠近时产生排斥，离开后恢复自由运动。",
  en: "For technology-themed backgrounds. Lines appear only between pairs within linkDistance, the pointer repels nearby particles, and they resume free drift after it leaves.",
},
  tags: ["background", "particles", "canvas", "network"],
  params: [
    slider("count", "粒子数量", "Particle count", "", 14, 40, 2, 26),
    slider("linkDistance", "连线距离", "Link distance", "px", 40, 110, 5, 70),
    slider("speed", "运动速度", "Drift speed", "", 0.2, 1.6, 0.1, 0.7),
  ],
  stacks: interactionStacks("ParticleNetwork", "particle-network", {
    zh: "画布不进入 Tab 顺序并提供静态文字说明，旁边的暂停按钮可用键盘操作。指针离开画布后粒子恢复自由漂移，不留下临时连线。",
    en: "Keep the canvas out of the tab order with a static description, and make the nearby pause button keyboard accessible. When the pointer leaves, particles resume free drift with no temporary links left behind.",
  }),
  sourcePath: "components/effects/ParticleNetwork.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针移入画布并靠近粒子，靠近的粒子缓慢避开指针，超出连线距离的线立即消失。",
      "指针离开画布后粒子恢复自由漂移，不留下临时连线。",
      "画布不进入 Tab 顺序并提供静态文字说明，旁边的暂停按钮可用键盘操作。",
      "把 count 设为 40、linkDistance 设为 110px，每对粒子最多一条线，关闭页面后帧循环停止。",
      "把指针移入画布并靠近粒子后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，靠近的粒子缓慢避开指针，超出连线距离的线立即消失。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Move the pointer into the canvas near particles: nearby particles ease away from the pointer and links disappear as soon as a pair exceeds the link distance.",
      "When the pointer leaves, particles resume free drift with no temporary links left behind.",
      "Keep the canvas out of the tab order with a static description, and make the nearby pause button keyboard accessible.",
      "At 40 particles and 110px links, each pair gets at most one line and the frame loop stops when the page is hidden.",
      "Repeat the action quickly after move the pointer into the canvas near particles. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and nearby particles ease away from the pointer and links disappear as soon as a pair exceeds the link distance.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
