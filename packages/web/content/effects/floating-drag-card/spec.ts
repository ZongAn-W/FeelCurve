import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: floatingDragCardSpec, instructions } = interactiveSpec({
  slug: "floating-drag-card",
  component: "FloatingDragCard",
  category: "pointer",
  input: "drag",
  name: { zh: "卡片悬浮跟随", en: "Floating Drag Card" },
  tagline: {
    zh: "拖动便签时卡片随方向倾斜，松手后回到中心",
    en: "Drag the note to tilt it in the direction of travel and release to recenter",
  },
  description: {
    zh: "适用于便签拖动和画布选区。水平偏移限制在正负 60px 内，倾角与水平偏移成正比。",
    en: "Use this for sticky notes and canvas selections. Clamp horizontal travel to 60px on either side and scale tilt with displacement.",
  },
  tags: ["drag", "card", "tilt"],
  params: [
    slider("angle", "倾斜上限", "Tilt limit", "°", 4, 24, 2, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "水平偏移限制在正负 60px 内，倾角与水平偏移成正比。弱化拖动区外框，保留便签自身的轮廓。舞台外围不另加描边。",
    en: "Clamp horizontal travel to 60px on either side and scale tilt with displacement. Keep the note silhouette distinct on a plain drag surface. Leave the stage unframed.",
  },
  boundary: {
    zh: "取消或失焦后清除偏移和旋转。",
    en: "Reset both translation and rotation on cancel or blur.",
  },
});
