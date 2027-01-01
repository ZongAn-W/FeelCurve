import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: lightPadSpec, instructions } = interactiveSpec({
  slug: "light-pad",
  component: "LightPad",
  category: "pointer",
  input: "drag",
  name: { zh: "色温亮度盘", en: "Light Pad" },
  tagline: {
    zh: "在色盘上拖动，横向调色温，纵向调亮度",
    en: "Drag across the pad for warmth and vertically for brightness",
  },
  description: {
    zh: "适用于灯光设置和照片校色。横坐标映射 2700 至 6500K，亮度取反向纵坐标。",
    en: "Use this for lighting controls and photo correction. Map x to 2700 through 6500K and invert y for brightness.",
  },
  tags: ["button", "lighting", "temperature"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "横向从 2700K 调至 6500K，纵向向上调亮。拖动时标记、十字线、灯泡和读数直接跟手。方向键每次调 1%，回车回到中心。只在键盘调节和取消复位时用 duration 过渡。",
    en: "Map horizontal travel to 2700–6500K and upward travel to brightness. Track the pointer directly with the marker, guides, bulb, and values. Use 1% arrow steps and Enter to reset. Apply duration to keyboard changes and cancellation only.",
  },
  boundary: {
    zh: "中心显示 4600K 和 50%，取消后回到拖前值。",
    en: "The center reads 4600K and 50% and cancellation restores both values.",
  },
});
