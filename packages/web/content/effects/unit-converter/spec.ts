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
    zh: "编辑厘米或英寸，刻度跟随长度，停笔后提示换算结果",
    en: "Edit centimeters or inches to move the ruler and highlight the result after typing",
  },
  description: {
    zh: "编辑厘米或英寸时，另一侧实时换算，下方标尺同步定位。停笔后结果轻轻抬起，连续输入时数字保持稳定。",
    en: "Edit either length to update its equivalent and the ruler immediately. The result lifts once you pause typing.",
  },
  tags: ["text", "length", "units"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("pause", "输入停顿", "Typing pause", "ms", 80, 600, 20, defaults.pause),
    slider("precision", "小数位上限", "Decimal places", "", 1, 6, 1, defaults.precision),
  ],
  geometry: {
    zh: "面板不加边框，输入侧用中性底色，换算结果用青绿色底。保留输入原文，按 1 英寸等于 2.54 厘米即时换算，结果最多保留 precision 位小数。标尺只显示 0 至 30 厘米，超出后停在端点。停笔 pause 毫秒后仅抬升结果一侧，lift 控制幅度。",
    en: "Use a borderless panel with a neutral input fill and a teal fill for the result. Keep the typed value and convert immediately at 2.54 cm per inch with at most precision decimal places. Clamp only the ruler to 0–30 cm. After the configured pause, lift only the result by the configured amplitude.",
  },
  boundary: {
    zh: "输入 25.4 厘米显示 10 英寸，清空后两侧都空。",
    en: "Enter 25.4 cm for 10 inches and clear both by clearing one.",
  },
});
