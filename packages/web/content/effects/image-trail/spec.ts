import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: imageTrailSpec, instructions } = interactiveSpec({
  slug: "image-trail",
  component: "ImageTrail",
  category: "pointer",
  input: "button",
  name: { zh: "鼠标图片拖尾", en: "Image Trail" },
  tagline: {
    zh: "划过画面时，沿途留下的照片依次缩小消失",
    en: "Move across the frame to leave a trail of shrinking photos",
  },
  description: {
    zh: "适用于相册封面和作品预览。每移动至少 spacing 像素放一张图，最多同时保留 8 张。",
    en: "Use this for album covers and portfolio previews. Add a photo after at least spacing pixels of travel and keep at most eight.",
  },
  tags: ["pointer", "trail", "photo"],
  params: [
    slider("spacing", "采样间距", "Sample spacing", "px", 8, 40, 4, defaults.spacing),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "每移动至少 spacing 像素放一张图，最多同时保留 8 张。",
    en: "Add a photo after at least spacing pixels of travel and keep at most eight.",
  },
  boundary: {
    zh: "指针停下后清除尾迹，保留静止的封面。",
    en: "Clear the trail after motion stops and keep the cover visible.",
  },
});
