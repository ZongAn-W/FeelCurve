import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: hoverZoomSpec, instructions } = interactiveSpec({
  slug: "hover-zoom",
  component: "HoverZoom",
  category: "pointer",
  input: "button",
  name: { zh: "图片悬停变焦", en: "Hover Zoom" },
  tagline: {
    zh: "移入图片放大整幅画面，焦点跟随指针",
    en: "Hover to enlarge the full picture around the pointer",
  },
  description: {
    zh: "适用于商品细节和图片预览。把指针位置换成百分比作为缩放原点，放大到 zoom 百分比。",
    en: "Use this for product details and image previews. Convert the pointer position to a percentage origin and scale to zoom percent.",
  },
  tags: ["image", "zoom", "pointer"],
  params: [
    slider("zoom", "放大比例", "Zoom scale", "%", 120, 240, 10, defaults.zoom),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "把指针位置换成百分比作为缩放原点，放大到 zoom 百分比。",
    en: "Convert the pointer position to a percentage origin and scale to zoom percent.",
  },
  boundary: {
    zh: "图片不越过裁切边界，键盘可从中心放大。",
    en: "Clip the image to the frame and support centered keyboard zoom.",
  },
});
