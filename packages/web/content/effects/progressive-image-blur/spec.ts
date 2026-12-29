import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const progressiveImageBlurSpec: EffectSpec = {
  slug: "progressive-image-blur",
  status: "live",
  category: "layout",
  name: {
  zh: "渐进清晰图片",
  en: "Progressive Image Blur",
},
  tagline: {
  zh: "点按重新加载预览，图片从模糊色块在指定时长内逐渐聚焦清晰",
  en: "Press reload and the preview sharpens from a blurred block to a clear image over the chosen duration",
},
  stageHint: {
  zh: "点按重新加载按钮",
  en: "Press the reload button",
},
  description: {
  zh: "用于封面图和媒体卡片。加载阶段显示模糊缩放图，随后清晰层淡入并停止缩放，快速重复触发只保留最新一次加载，完成后阴影保持稳定。",
  en: "For covers and media cards. A blurred, scaled image shows while loading. The clear layer then fades in and scaling stops. Repeated presses keep only the latest load, and the finished card keeps a stable shadow.",
},
  tags: ["image", "blur", "loading", "placeholder"],
  params: [
    slider("blur", "初始模糊", "Initial blur", "px", 8, 24, 2, 16),
    slider("duration", "清晰时长", "Reveal duration", "ms", 500, 1400, 100, 800),
    slider("scale", "初始缩放", "Initial scale", "", 1, 1.08, 0.02, 1.04),
  ],
  stacks: interactionStacks("ProgressiveImageBlur", "progressive-image-blur", {
    zh: "重新加载按钮可用 Tab 聚焦并由 Enter 触发，状态变化通过 aria-live 播报，图片提供中英文替代文本。加载中再次点按会从当前状态重新开始，只保留一个加载计时器，卸载时清理且不更新已卸载组件。",
    en: "Make the reload button reachable by Tab and Enter, announce state through aria-live, and provide bilingual alt text for the picture. Pressing again mid-reveal restarts from the current state with one timer, cleared on unmount with no updates after unmount.",
  }),
  sourcePath: "components/effects/ProgressiveImageBlur.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按重新加载按钮，图片回到模糊放大态并在 duration 内逐渐清晰，清晰后取消缩放，按钮显示已完成。",
      "加载中再次点按会从当前状态重新开始，只保留一个加载计时器，卸载时清理且不更新已卸载组件。",
      "重新加载按钮可用 Tab 聚焦并由 Enter 触发，状态变化通过 aria-live 播报，图片提供中英文替代文本。",
      "把 blur 设为 24px、duration 设为 1400ms、scale 设为 1.08 时图片边缘不露出容器，完成后无模糊残留，减少动态效果时直接显示清晰图。",
      "点按重新加载按钮后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，图片回到模糊放大态并在 duration 内逐渐清晰，清晰后取消缩放，按钮显示已完成。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the reload button: the image returns to blurred enlargement, sharpens across duration, drops the scale, and the button reports completion.",
      "Pressing again mid-reveal restarts from the current state with one timer, cleared on unmount with no updates after unmount.",
      "Make the reload button reachable by Tab and Enter, announce state through aria-live, and provide bilingual alt text for the picture.",
      "At 24px blur, 1400ms, and 1.08 scale, edges stay clipped, no blur remains at the end, and reduced motion shows the clear image immediately.",
      "Repeat the action quickly after press the reload button. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the image returns to blurred enlargement, sharpens across duration, drops the scale, and the button reports completion.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
