import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: ringGallerySpec, instructions } = interactiveSpec({
  slug: "ring-gallery",
  component: "RingGallery",
  category: "pointer",
  input: "drag",
  name: { zh: "3D 环形画廊", en: "3D Ring Gallery" },
  tagline: {
    zh: "横拖图片环，松手后最近的图片转到正面",
    en: "Drag the ring sideways and release to center the nearest picture",
  },
  description: {
    zh: "适用于商品橱窗和相册选图。六张图相隔 60 度，每横移 64px 转过一张。",
    en: "Use this for product showcases and photo pickers. Space six images 60 degrees apart and rotate one position per 64px.",
  },
  tags: ["carousel", "perspective", "drag"],
  params: [
    slider("radius", "环绕半径", "Ring radius", "px", 70, 110, 5, defaults.radius),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "六张图相隔 60 度，每横移 64px 转过一张。弱化画廊底板，保留照片投影与透视。舞台外围不另加描边。",
    en: "Space six images 60 degrees apart and rotate one position per 64px. Keep the gallery base subtle and preserve photo shadows and perspective. Leave the stage unframed.",
  },
  boundary: {
    zh: "左右键每次转一格，跨过首尾时保持旋转方向。",
    en: "Move one slot per arrow press and keep direction across the wrap.",
  },
});
