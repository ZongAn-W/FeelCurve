import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: imageBlindsSpec, instructions } = interactiveSpec({
  slug: "image-blinds",
  component: "ImageBlinds",
  category: "layout",
  input: "button",
  name: { zh: "图片百叶窗切换", en: "Image Blinds" },
  tagline: {
    zh: "点按图片，竖条依次翻到下一张风景",
    en: "Tap the image to flip vertical strips to the next scene",
  },
  description: {
    zh: "适用于图集切换和封面轮换。把画面等分成 count 条，每条延后 35ms 绕纵轴翻转。",
    en: "Use this for gallery transitions and cover rotations. Divide the scene into count strips and stagger their vertical-axis flips by 35ms.",
  },
  tags: ["image", "blinds", "strips"],
  params: [
    slider("count", "条带数量", "Strip count", "", 4, 14, 1, defaults.count),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "把画面等分成 count 条，每条延后 35ms 绕纵轴翻转。",
    en: "Divide the scene into count strips and stagger their vertical-axis flips by 35ms.",
  },
  boundary: {
    zh: "背面图片方向正确，翻转结束后拼出完整画面。",
    en: "Keep the reverse image upright and align every strip at rest.",
  },
});
