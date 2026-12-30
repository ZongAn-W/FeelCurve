import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: explodedCardSpec, instructions } = interactiveSpec({
  slug: "exploded-card",
  component: "ExplodedCard",
  category: "layout",
  input: "button",
  name: { zh: "卡片拆解", en: "Exploded Card" },
  tagline: {
    zh: "点按卡片，底色、图案和边框沿斜轴分离",
    en: "Tap the card to separate its base, artwork, and frame along a diagonal",
  },
  description: {
    zh: "适用于图层说明和印刷预览。让中层静止，另外两层沿相反方向各移动 gap 像素。",
    en: "Use this for layer diagrams and print previews. Hold the middle layer still and offset the other two by gap in opposite directions.",
  },
  tags: ["layers", "depth", "card"],
  params: [
    slider("gap", "分层距离", "Layer spacing", "px", 12, 36, 4, defaults.gap),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "让中层静止，另外两层沿相反方向各移动 gap 像素。",
    en: "Hold the middle layer still and offset the other two by gap in opposite directions.",
  },
  boundary: {
    zh: "合并时三层四角重新对齐，顺序保持不变。",
    en: "Align all four corners again on collapse without reordering layers.",
  },
});
