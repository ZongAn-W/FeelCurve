import { pendingVerification, slider } from "../shared/component-stacks";
import { scrollBounds, scrollHint, scrollStacks } from "../shared/scroll";
import type { EffectSpec } from "../types";
import { scrollCardStackDefaults } from "./constants";

const slug = "scroll-card-stack";

export const scrollCardStackSpec: EffectSpec = {
  slug,
  status: "live",
  category: "scroll",
  name: { zh: "滚动卡片层叠", en: "Scroll Card Stack" },
  tagline: {
    zh: "向下滚动，新卡片从下方盖上来，前一张逐渐缩小",
    en: "Scroll down to slide each card over the last as the earlier cards shrink",
  },
  description: {
    zh: "适合分步介绍和作品集。调节层间距，让每张卡片的上沿露出来，再用缩放比例控制前后距离感。",
    en: "For walkthroughs and portfolios. Set the gap to expose the top edges and adjust the scale to change how deep the stack looks.",
  },
  stageHint: scrollHint,
  tags: ["scroll", "滚动", "card", "stack", "sticky", "作品集", "叠放"],
  params: [
    slider("gap", "层间距", "Layer gap", "px", 4, 24, 1, scrollCardStackDefaults.gap),
    slider("scale", "后层缩放", "Layer scale", "×", 0.8, 1, 0.01, scrollCardStackDefaults.scale),
    slider("distance", "滚动行程", "Scroll distance", "px", 300, 1500, 50, scrollCardStackDefaults.distance),
  ],
  stacks: scrollStacks("ScrollCardStack", slug),
  sourcePath: "components/effects/ScrollCardStack.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "起点只显示第一张卡片。",
      "每段结束时新卡片的上沿比前一张低一个层间距。",
      "后层按深度逐级缩放，最上层保持原尺寸。",
      "最后一张完全进入，底边与视口对齐。",
      "反向滚动依次还原，读屏顺序不变。",
      scrollBounds.zh,
      "开启 prefers-reduced-motion 后改为普通纵向列表，每张都能读到。",
    ],
    en: [
      "Only the first card is visible at the start.",
      "Each settled card starts one gap below its predecessor.",
      "Deeper layers scale by depth and the top card stays full size.",
      "The final card enters fully and aligns with the bottom edge.",
      "Scrolling back restores cards in order without changing reading order.",
      scrollBounds.en,
      "With prefers-reduced-motion, use a regular vertical list with every card accessible.",
    ],
  },
  previewWidth: 300,
};
