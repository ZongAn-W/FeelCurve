import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: unitConverterSpec, instructions } = interactiveSpec({
  slug: "unit-converter",
  component: "UnitConverter",
  category: "text",
  input: "field",
  name: { zh: "双向单位换算", en: "Unit Converter" },
  tagline: {
    zh: "编辑任一侧长度，另一侧的结果随之跳动",
    en: "Edit either length to animate the converted result",
  },
  description: {
    zh: "适用于尺寸标注和打印换算。以正在编辑的一侧为准，按每英寸 2.54 厘米换算。",
    en: "Use this for dimension labels and print sizing. Use the edited side as input with 2.54 centimeters per inch.",
  },
  tags: ["text", "length", "units"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "以正在编辑的一侧为准，按每英寸 2.54 厘米换算。",
    en: "Use the edited side as input with 2.54 centimeters per inch.",
  },
  boundary: {
    zh: "输入 25.4 厘米显示 10 英寸，清空后两侧都空。",
    en: "Enter 25.4 cm for 10 inches and clear both by clearing one.",
  },
});
