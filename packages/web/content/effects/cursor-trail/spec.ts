import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const cursorTrailSpec: EffectSpec = {
  slug: "cursor-trail",
  status: "live",
  category: "pointer",
  name: {
  zh: "指针拖尾",
  en: "Pointer Trail",
},
  tagline: {
  zh: "移动指针，沿途留下逐渐消失的粒子或图片",
  en: "Move the pointer to leave a fading trail of dots or images",
},
  stageHint: {
  zh: "移动指针，图片模式也可点按切换封面",
  en: "Move the pointer or tap to change the cover in image mode",
},
  description: {
  zh: "用光点标记演示轨迹，或用交替出现的图片预览作品集。调整间距、大小、旋转和淡出时间。",
  en: "Trace a gesture with dots or preview a portfolio with images. Tune spacing, size, rotation, and fade time.",
},
  tags: ["cursor", "trail", "particles", "pointer"],
  params: [
    slider("count", "数量上限", "Trail limit", "", 8, 24, 2, 14),
    slider("size", "基础尺寸", "Base size", "px", 2, 6, 1, 4),
    slider("life", "存活时长", "Lifetime", "ms", 100, 1200, 20, 600),
    { kind: "boolean", key: "images", label: { zh: "图片拖尾", en: "Image trail" }, default: false },
    slider("spacing", "采样间距", "Spacing", "px", 0, 40, 4, 4),
    slider("rotation", "图片旋转", "Image rotation", "°", 0, 36, 3, 18),
  ],
  stacks: interactionStacks("CursorTrail", "cursor-trail", {
    zh: "装饰层使用 aria-hidden。图片模式支持键盘切换封面。指针离开舞台后停止生成新点且剩余粒子自然消失，重复进入不会形成残留堆叠。",
    en: "Hide decorative marks from screen readers and allow keyboard cover changes in image mode. After the pointer leaves, no new dots appear and remaining ones fade, with no buildup on re-entry.",
  }),
  sourcePath: "components/effects/CursorTrail.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "移动指针，图片模式也可点按切换封面，指针路径上留下连续小点，移动越快间距越大，停下后在 life 内逐个淡出。",
      "指针离开舞台后停止生成新点且剩余粒子自然消失，重复进入不会形成残留堆叠。",
      "装饰层使用 aria-hidden。图片模式支持键盘切换封面。",
      "把 count 设为 24、life 设为 900ms 时同时存在的粒子不超过 24 个，圆角边缘外没有可见点。",
      "移动指针，图片模式也可点按切换封面后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后停用拖尾，仍可切换静态图片。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Move the pointer or tap to change the cover in image mode: dots trail along the path with wider spacing at higher speed, then each fades within life after movement stops.",
      "After the pointer leaves, no new dots appear and remaining ones fade, with no buildup on re-entry.",
      "Hide decorative marks from screen readers and allow keyboard cover changes in image mode.",
      "At 24 dots and 900ms life, no more than 24 exist at once and none render outside the rounded edge.",
      "Repeat the action quickly after sweep the pointer across the stage. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, omit trails and keep the static cover selectable.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
