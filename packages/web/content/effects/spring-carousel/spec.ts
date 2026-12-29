import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const springCarouselSpec: EffectSpec = {
  slug: "spring-carousel",
  status: "live",
  category: "layout",
  name: {
  zh: "弹性轮播",
  en: "Spring Carousel",
},
  tagline: {
  zh: "横向拖动卡片，松手后带着惯性吸附到最近一张",
  en: "Drag cards sideways and release to glide with momentum into the nearest snap",
},
  stageHint: {
  zh: "横向拖动卡片后松手",
  en: "Drag the cards sideways and release",
},
  description: {
  zh: "适合图片故事与推荐卡。拖动时卡片跟手，快甩会多走几张，慢拖则回到最近锚点，边缘保留阻力。",
  en: "For image stories and recommendation cards. Cards track the pointer, a quick flick advances farther, a slow drag settles nearby, and edges add resistance.",
},
  tags: ["carousel", "drag", "spring", "snap"],
  params: [
    slider("cardCount", "卡片数量", "Card count", "", 3, 6, 1, 4),
    slider("gap", "卡片间距", "Card gap", "px", 8, 28, 2, 14),
    slider("stiffness", "回弹刚度", "Snap stiffness", "", 120, 420, 10, 260),
  ],
  stacks: interactionStacks("SpringCarousel", "spring-carousel", {
    zh: "左右方向键逐张切换，按钮焦点保持可见。拖动中按 Escape 或触发 pointercancel 时，回到拖动开始前的锚点。",
    en: "The left and right arrow keys step between cards and keep button focus visible. Escape or pointercancel mid-drag returns the row to the anchor it started from.",
  }),
  sourcePath: "components/effects/SpringCarousel.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "横向拖动卡片后松手，卡片带着速度继续移动并吸附到最近锚点。",
      "拖动中按 Escape 或触发 pointercancel 时，回到拖动开始前的锚点。",
      "左右方向键逐张切换，按钮焦点保持可见。",
      "快速连续甩动后停在有效索引，首尾卡片不露出空白区域。",
      "横向拖动卡片后松手后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，卡片带着速度继续移动并吸附到最近锚点。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag the cards sideways and release: the row glides with its release velocity and snaps to the nearest anchor.",
      "Escape or pointercancel mid-drag returns the row to the anchor it started from.",
      "The left and right arrow keys step between cards and keep button focus visible.",
      "After rapid flicks the row stops on a valid index with no blank gap beyond the first or last card.",
      "Repeat the action quickly after drag the cards sideways and release. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the row glides with its release velocity and snaps to the nearest anchor.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
