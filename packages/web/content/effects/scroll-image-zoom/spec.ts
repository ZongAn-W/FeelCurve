import { pendingVerification, slider } from "../shared/component-stacks";
import { scrollBounds, scrollHint, scrollStacks } from "../shared/scroll";
import type { EffectSpec } from "../types";
import { scrollImageZoomDefaults } from "./constants";

const slug = "scroll-image-zoom";

export const scrollImageZoomSpec: EffectSpec = {
  slug,
  status: "live",
  category: "scroll",
  name: { zh: "滚动缩放图片", en: "Scroll Image Zoom" },
  tagline: {
    zh: "向下滚动，圆角小图从中心放大，直到铺满画面",
    en: "Scroll down to expand a rounded image from the center until it fills the frame",
  },
  description: {
    zh: "适合摄影作品和产品大图。调整起始比例和圆角，比较图片从缩略图放大到全幅的过程。",
    en: "For photography and product galleries. Adjust the starting scale and corners to see how a thumbnail grows into a full image.",
  },
  stageHint: scrollHint,
  tags: ["scroll", "滚动", "image", "zoom", "scale", "放大", "圆角"],
  params: [
    slider("start", "起始比例", "Starting scale", "×", 0.3, 0.9, 0.05, scrollImageZoomDefaults.start),
    slider("radius", "初始圆角", "Initial radius", "px", 0, 90, 2, scrollImageZoomDefaults.radius),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1200, 50, scrollImageZoomDefaults.distance),
  ],
  stacks: scrollStacks("ScrollImageZoom", slug),
  sourcePath: "components/effects/ScrollImageZoom.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "起点比例和圆角与参数一致。",
      "放大时中心位置不变，图像不拉伸。",
      "滚到一半时缩放比例为起始比例与 1 的平均值。",
      "终点铺满画面，图片容器圆角为零。",
      "反向滚动还原原图，替代文本不变。",
      scrollBounds.zh,
      "开启 prefers-reduced-motion 时直接展示全幅图，去掉额外滚动距离。",
    ],
    en: [
      "Initial scale and radius match the controls.",
      "The center stays fixed and the image never stretches.",
      "At halfway the scale is the average of the starting scale and 1.",
      "The image fills the frame with zero container radius at the end.",
      "Scrolling back restores the thumbnail with unchanged alternative text.",
      scrollBounds.en,
      "With prefers-reduced-motion, show the full image without extra scroll space.",
    ],
  },
  previewWidth: 300,
};
