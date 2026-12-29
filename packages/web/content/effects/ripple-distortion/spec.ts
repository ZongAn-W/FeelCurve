import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const rippleDistortionSpec: EffectSpec = {
  slug: "ripple-distortion",
  status: "live",
  category: "layout",
  name: {
  zh: "水波扰动背景",
  en: "Ripple Distortion Backdrop",
},
  tagline: {
  zh: "点按底图产生向外扩散的波纹，局部图像随之折射并衰减",
  en: "Tap the artwork to send ripples outward, bending slices of the image before calming again",
},
  stageHint: {
  zh: "点按画面任意位置",
  en: "Tap anywhere on the artwork",
},
  description: {
  zh: "用于封面或主视觉。点按位置生成一圈水波，画面按水平切片产生位移，振幅按 decay 衰减，波纹消失后恢复原图。",
  en: "For covers and hero art. A tap starts a ring that shifts horizontal slices of the picture. Amplitude decays by the decay setting and the artwork returns to rest.",
},
  tags: ["background", "ripple", "canvas", "pointer"],
  params: [
    slider("ripples", "同时波纹", "Active ripples", "", 2, 6, 1, 4),
    slider("amplitude", "最大振幅", "Peak amplitude", "px", 4, 20, 2, 10),
    slider("decay", "衰减速度", "Decay rate", "", 0.4, 1.2, 0.1, 0.7),
  ],
  stacks: interactionStacks("RippleDistortion", "ripple-distortion", {
    zh: "画布保持可读的图片说明，底图在无脚本时仍显示，键盘不依赖画布操作。快速连续点按只保留最新的 ripples 圈，卸载时停止帧循环并释放画布。",
    en: "Give the canvas a readable image label, keep the still artwork visible without script, and do not rely on canvas keyboard input. Rapid taps keep only the newest ripples, and unmounting stops the loop and releases the canvas.",
  }),
  sourcePath: "components/effects/RippleDistortion.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按画面任意位置，点击处出现一圈波纹并向外扩散，画面切片随波形左右偏移后复原。",
      "快速连续点按只保留最新的 ripples 圈，卸载时停止帧循环并释放画布。",
      "画布保持可读的图片说明，底图在无脚本时仍显示，键盘不依赖画布操作。",
      "把 amplitude 设为 20px 且 ripples 设为 6，波纹期间图片不越出圆角裁切，衰减后与原图重合。",
      "点按画面任意位置后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，点击处出现一圈波纹并向外扩散，画面切片随波形左右偏移后复原。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Tap anywhere on the artwork: a ring expands from the tap while picture slices shift sideways with the wave and return to rest.",
      "Rapid taps keep only the newest ripples, and unmounting stops the loop and releases the canvas.",
      "Give the canvas a readable image label, keep the still artwork visible without script, and do not rely on canvas keyboard input.",
      "At 20px amplitude and six ripples, slices stay inside the rounded clip and realign exactly after decay.",
      "Repeat the action quickly after tap anywhere on the artwork. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and a ring expands from the tap while picture slices shift sideways with the wave and return to rest.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
