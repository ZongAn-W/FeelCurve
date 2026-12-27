import { pendingVerification, slider } from "../shared/component-stacks";
import { scrollBounds, scrollHint, scrollStacks } from "../shared/scroll";
import type { EffectSpec } from "../types";
import { scrollTextRevealDefaults } from "./constants";

const slug = "scroll-text-reveal";

export const scrollTextRevealSpec: EffectSpec = {
  slug,
  status: "live",
  category: "scroll",
  name: { zh: "滚动文字点亮", en: "Scroll Text Reveal" },
  tagline: {
    zh: "向下滚动，中文逐字点亮，英文逐词点亮",
    en: "Scroll down to light up Chinese characters or English words in order",
  },
  description: {
    zh: "适合文章引言和产品介绍。调暗未读部分或加一点模糊，拖动过渡宽度滑块，看看同时有多少字在变亮。",
    en: "For introductions and product stories. Dim or blur the unread text and adjust how many units brighten together.",
  },
  stageHint: scrollHint,
  tags: ["scroll", "滚动", "text", "reading", "highlight", "段落", "阅读"],
  params: [
    slider("opacity", "初始透明度", "Initial opacity", "%", 10, 80, 5, scrollTextRevealDefaults.opacity),
    slider("width", "过渡宽度", "Transition width", "", 1, 12, 1, scrollTextRevealDefaults.width),
    slider("blur", "初始模糊", "Initial blur", "px", 0, 4, 0.1, scrollTextRevealDefaults.blur),
    slider("distance", "滚动距离", "Scroll distance", "px", 200, 1200, 50, scrollTextRevealDefaults.distance),
  ],
  stacks: scrollStacks("ScrollTextReveal", slug),
  sourcePath: "components/effects/ScrollTextReveal.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "起点使用设定的透明度和模糊半径。",
      "终点所有文字完全清晰且不透明。",
      "中途反向滚动，同一位置的亮度一致。",
      "调整过渡宽度不改变段落换行。",
      "英文单词和组合字符不会被拆开，读屏只读一遍。",
      scrollBounds.zh,
      "开启 prefers-reduced-motion 时直接显示清晰全文，去掉额外滚动距离。",
    ],
    en: [
      "Initial opacity and blur match the controls.",
      "All text ends sharp and opaque.",
      "Reversing to the same position restores the same brightness.",
      "Changing transition width preserves line breaks.",
      "Words and grapheme clusters stay intact. Screen readers read the text once.",
      scrollBounds.en,
      "With prefers-reduced-motion, show the full sharp text without extra scrolling.",
    ],
  },
  previewWidth: 300,
};
