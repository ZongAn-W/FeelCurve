import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: typePressureSpec, instructions } = interactiveSpec({
  slug: "type-pressure",
  component: "TypePressure",
  category: "text",
  input: "button",
  name: { zh: "字面受压", en: "Type Pressure" },
  tagline: {
    zh: "沿文字移动，靠近指针的字被压扁",
    en: "Move along the line to compress letters near the pointer",
  },
  description: {
    zh: "适用于互动标题和字形实验。按水平距离衰减压缩比例，底边固定。",
    en: "Use this for interactive headlines and type experiments. Reduce compression with horizontal distance and anchor each baseline.",
  },
  tags: ["text", "letters", "pressure"],
  params: [
    slider("depth", "压缩幅度", "Compression", "%", 20, 70, 5, defaults.depth),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按水平距离衰减压缩比例，底边固定。文字按压区用实色底，保留字形形变。舞台外围不另加描边。",
    en: "Reduce compression with horizontal distance and anchor each baseline. Use a solid press surface and preserve the glyph deformation. Leave the stage unframed.",
  },
  boundary: {
    zh: "移出后所有字的纵向比例回到 1。",
    en: "All vertical scales return to one on exit.",
  },
});
