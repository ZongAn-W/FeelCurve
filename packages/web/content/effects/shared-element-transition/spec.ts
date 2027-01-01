import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: sharedElementTransitionSpec, instructions } = interactiveSpec({
  slug: "shared-element-transition",
  component: "SharedElementTransition",
  category: "layout",
  input: "button",
  name: { zh: "共享元素切换", en: "Shared Element Transition" },
  tagline: {
    zh: "点按缩略图，同一张图移动并放大为封面",
    en: "Tap a thumbnail to move and enlarge it into the cover",
  },
  description: {
    zh: "适用于列表详情和封面预览。复用一个图像节点，在左侧方形缩略图与铺满容器的封面之间插值。",
    en: "Use this for list details and cover previews. Interpolate one image between a square on the left and a full cover.",
  },
  tags: ["thumbnail", "transition", "photo"],
  params: [
    slider("size", "缩略图宽度", "Thumbnail width", "px", 44, 84, 4, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "从列表打开任意一项，让该行的同一个方形缩略图节点移动并展开为封面。其余行淡出并停用。再次点按或按 Escape 收起，焦点回到原行。",
    en: "Open any row by moving its own square thumbnail into the cover position. Fade and disable the other rows. Press again or use Escape to collapse the same element back to its row and restore focus.",
  },
  boundary: {
    zh: "收起后缩略图回到原位，不出现第二张图片。",
    en: "Return the thumbnail to its slot without a duplicate image.",
  },
});
