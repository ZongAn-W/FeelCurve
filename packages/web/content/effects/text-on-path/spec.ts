import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: textOnPathSpec, instructions } = interactiveSpec({
  slug: "text-on-path",
  component: "TextOnPath",
  category: "text",
  input: "playback",
  name: { zh: "文字路径环绕", en: "Text on a Path" },
  tagline: {
    zh: "文字沿圆周旋转，点按可暂停或继续",
    en: "Letters rotate around a circle until you tap to pause or resume",
  },
  description: {
    zh: "适用于圆形印章和环形标题。用独立的 SVG 圆形路径排字，让整条路径匀速旋转。",
    en: "Use this for round seals and circular headings. Set type on a unique circular SVG path and rotate the group at a constant rate.",
  },
  tags: ["path", "svg", "circle"],
  params: [
    slider("radius", "文字半径", "Text radius", "px", 40, 60, 4, defaults.radius),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "用独立的 SVG 圆形路径排字，让整条路径匀速旋转。",
    en: "Set type on a unique circular SVG path and rotate the group at a constant rate.",
  },
  boundary: {
    zh: "多个实例的路径标识不冲突，暂停时角度保持不变。",
    en: "Use unique path IDs across instances and hold the angle on pause.",
  },
});
