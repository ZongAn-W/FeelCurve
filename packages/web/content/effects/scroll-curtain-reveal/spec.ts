import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const scrollCurtainRevealSpec: EffectSpec = {
  slug: "scroll-curtain-reveal",
  status: "live",
  category: "scroll",
  name: {
  zh: "滚动开幕帘",
  en: "Scroll Curtain Reveal",
},
  tagline: {
  zh: "向下滚动时左右两片幕帘向两侧分开，露出后面的图像与标题",
  en: "Scroll down and two curtain panels part sideways to reveal the image and title behind them",
},
  stageHint: {
  zh: "在面板内向下滚动到一半",
  en: "Scroll halfway down the panel",
},
  description: {
  zh: "用于产品揭幕章节。幕帘开合由滚动进度连续控制，中缝和倾角按进度插值，向上滚回时重新合拢，不使用独立播放计时器。",
  en: "For product reveal sections. Scroll progress continuously controls the gap and tilt of the curtain panels. Scrolling up closes them again, with no separate playback timer.",
},
  tags: ["scroll", "curtain", "reveal", "mask"],
  params: [
    slider("panels", "幕帘片数", "Curtain panels", "", 2, 4, 1, 2),
    slider("maxGap", "最大开缝", "Max opening", "%", 40, 90, 5, 70),
    slider("fold", "边缘倾斜", "Edge fold", "°", 0, 8, 1, 3),
  ],
  stacks: interactionStacks("ScrollCurtainReveal", "scroll-curtain-reveal", {
    zh: "滚动面板可聚焦，方向键与 PageDown 滚动，Home 与 End 到首尾，揭示后的标题可进入 Tab 顺序。向上滚回顶部时幕帘重新合拢并遮住图像，快速往返滚动时开合跟随当前进度，不留下撕裂缝隙。",
    en: "Make the scroll panel focusable, scroll with arrow keys, PageDown, Home, and End, and let the revealed title enter the tab order. Scrolling back to the top closes the curtain over the image, and rapid reversing tracks current progress without torn gaps.",
  }),
  sourcePath: "components/effects/ScrollCurtainReveal.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在面板内向下滚动到一半，幕帘中缝打开到约 maxGap 的一半，后方图像逐渐露出，幕帘边缘不闪烁。",
      "向上滚回顶部时幕帘重新合拢并遮住图像，快速往返滚动时开合跟随当前进度，不留下撕裂缝隙。",
      "滚动面板可聚焦，方向键与 PageDown 滚动，Home 与 End 到首尾，揭示后的标题可进入 Tab 顺序。",
      "把 maxGap 设为 90%、panels 设为 4 时幕帘完全打开后图像覆盖舞台且不溢出圆角，回到顶部完全遮住，减少动态效果时直接显示完整图像与标题。",
      "在面板内向下滚动到一半后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，幕帘中缝打开到约 maxGap 的一半，后方图像逐渐露出，幕帘边缘不闪烁。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Scroll halfway down the panel: the gap opens to about half of maxGap, the image behind shows through, and curtain edges do not flicker.",
      "Scrolling back to the top closes the curtain over the image, and rapid reversing tracks current progress without torn gaps.",
      "Make the scroll panel focusable, scroll with arrow keys, PageDown, Home, and End, and let the revealed title enter the tab order.",
      "At 90% opening and four strips, the fully open curtain reveals the whole stage within its rounded clip, the top hides it again, and reduced motion shows the complete image and title.",
      "Repeat the action quickly after scroll halfway down the panel. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the gap opens to about half of maxGap, the image behind shows through, and curtain edges do not flicker.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
