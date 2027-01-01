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
    zh: "适用于作品集预览和商品图册。点开缩略图，在独立灯箱中翻页或放大细节，关闭后回到原位。",
    en: "Use this for portfolio previews and product galleries. Open a lightbox to browse or zoom in, then close it to return to the thumbnail.",
  },
  tags: ["layout", "photo", "zoom"],
  params: [
    slider("zoom", "放大比例", "Zoom", "%", 120, 200, 10, defaults.zoom),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "从叠放的缩略图放大到原生 dialog，点图按 zoom 百分比放大。用左右键或按钮循环切换三幅图，换图时重置缩放。关闭时缩回缩略图并还焦。",
    en: "Expand a stack of thumbnails into a native dialog. Tap the image to scale it to zoom percent. Cycle through three images with arrows or buttons, resetting zoom each time. Collapse back to the thumbnail and restore focus on close.",
  },
  boundary: {
    zh: "第 3 张向后翻回第 1 张，Escape 关闭。",
    en: "Advancing from picture three returns to one and Escape closes the viewer.",
  },
});
