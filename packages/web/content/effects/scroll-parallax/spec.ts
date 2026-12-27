import { pendingVerification, slider } from "../shared/component-stacks";
import { scrollBounds, scrollHint, scrollStacks } from "../shared/scroll";
import type { EffectSpec } from "../types";
import { scrollParallaxDefaults } from "./constants";

const slug = "scroll-parallax";

export const scrollParallaxSpec: EffectSpec = {
  slug,
  status: "live",
  category: "scroll",
  name: { zh: "多层滚动视差", en: "Scroll Parallax" },
  tagline: {
    zh: "滚动时近景移动得快，远处的山峰移动得慢",
    en: "Scroll to move the foreground faster than the distant peaks",
  },
  description: {
    zh: "适合风景插画和产品首屏。调整近景与远景的速度比，再改变跟随延迟，观察停止滚动后各层多久停下。",
    en: "For landscape illustrations and product headers. Compare layer speeds and adjust how quickly the scene settles after scrolling stops.",
  },
  stageHint: scrollHint,
  tags: ["scroll", "滚动", "parallax", "depth", "layers", "景深", "多层"],
  params: [
    slider("ratio", "近景与远景速度比", "Near to far speed", "×", 1, 6, 0.25, scrollParallaxDefaults.ratio),
    slider("travel", "最大位移", "Max travel", "px", 20, 100, 5, scrollParallaxDefaults.travel),
    slider("lag", "跟随延迟", "Follow lag", "ms", 0, 300, 10, scrollParallaxDefaults.lag),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1200, 50, scrollParallaxDefaults.distance),
  ],
  stacks: scrollStacks("ScrollParallax", slug),
  sourcePath: "components/effects/ScrollParallax.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "速度比为 1 时所有图层同步移动。",
      "终点近景位移等于最大位移，远景位移除以速度比。",
      "延迟为 0 时立即跟手。",
      "快速反向滚动后停稳，回到起点时各层归位。",
      "最大位移下不露底，读屏只读整幅图的名称。",
      scrollBounds.zh,
      "开启 prefers-reduced-motion 后图层静止，取消额外滚动距离。",
    ],
    en: [
      "All layers move together at a ratio of 1.",
      "The foreground ends at max travel and the background at max travel divided by the ratio.",
      "Zero lag tracks scrolling immediately.",
      "Quick reversals settle correctly and all layers reset at the start.",
      "Maximum travel exposes no gaps. Screen readers announce one scene label.",
      scrollBounds.en,
      "With prefers-reduced-motion, keep layers still and remove extra scroll space.",
    ],
  },
  previewWidth: 300,
};
