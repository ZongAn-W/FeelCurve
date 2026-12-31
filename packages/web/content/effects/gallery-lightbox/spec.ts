import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: galleryLightboxSpec, instructions } = interactiveSpec({
  slug: "gallery-lightbox",
  component: "GalleryLightbox",
  category: "layout",
  input: "button",
  name: { zh: "相册灯箱", en: "Gallery Lightbox" },
  tagline: {
    zh: "点缩略图打开灯箱，切换照片后再点图放大",
    en: "Open a thumbnail, browse the gallery, and tap to zoom",
  },
  description: {
    zh: "适用于作品集预览和商品图册。在舞台内切换三张图，换图时清除缩放。",
    en: "Use this for portfolio previews and product galleries. Cycle through three pictures in the stage and reset zoom on navigation.",
  },
  tags: ["layout", "photo", "zoom"],
  params: [
    slider("zoom", "放大比例", "Zoom", "%", 120, 200, 10, defaults.zoom),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "在舞台内切换三张图，换图时清除缩放。",
    en: "Cycle through three pictures in the stage and reset zoom on navigation.",
  },
  boundary: {
    zh: "第 3 张向后翻回第 1 张，Escape 关闭。",
    en: "Advancing from picture three returns to one and Escape closes the viewer.",
  },
});
