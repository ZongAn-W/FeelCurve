import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: discCarouselSpec, instructions } = interactiveSpec({
  slug: "disc-carousel",
  component: "DiscCarousel",
  category: "pointer",
  input: "drag",
  name: { zh: "唱片轮播", en: "Disc Carousel" },
  tagline: {
    zh: "横拖唱片，两侧的唱片旋转到正面",
    en: "Drag across the records to spin a side disc into view",
  },
  description: {
    zh: "用于专辑选择和唱片收藏。两侧唱片斜放，靠近中央时盘面转正，封套图案随之转动。",
    en: "Browse albums or a record collection. Each disc turns toward the viewer as it slides into the center, spinning its label along the way.",
  },
  tags: ["disc", "carousel", "perspective"],
  params: [
    slider("tilt", "盘面倾角", "Disc tilt", "°", 20, 68, 4, defaults.tilt),
    slider("duration", "归位时长", "Settling duration", "ms", 200, 1000, 40, defaults.duration),
  ],
  geometry: {
    zh: "五张唱片循环排列，相邻中心距离为容器宽的 37%。两侧盘面倾斜 tilt 度，中央倾角为其 43%。每移动一格转动盘标 135 度，松手后用 duration 毫秒归位。点左碟后退，点中间或右碟前进，方向键可切换。",
    en: "Loop five discs spaced 37% of the container width apart. Tilt the side discs by tilt degrees and the center disc by 43% of that angle. Rotate each label 135 degrees per slot. Settle over duration milliseconds. Tap the left disc to go back, the center or right to advance, or use the arrow keys.",
  },
  boundary: {
    zh: "横拖不足 36px 时回位，达到 36px 后松手只换一张。拖回、取消或失焦时保留原唱片。",
    en: "Snap back below 36px. Change by one record on release at or beyond 36px. Keep the record on retreat, cancellation, or blur.",
  },
});
