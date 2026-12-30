import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: waveFillButtonSpec, instructions } = interactiveSpec({
  slug: "wave-fill-button",
  component: "WaveFillButton",
  category: "pointer",
  input: "button",
  name: { zh: "液体填充按钮", en: "Wave Fill Button" },
  tagline: {
    zh: "点按按钮，波浪从底部升起，再点一次退下",
    en: "Tap the button to raise a wave from below and tap again to drain it",
  },
  description: {
    zh: "适用于容量选择和注水控制。用两段弧线画波峰，沿纵轴移动整层填色并裁切在圆角内。",
    en: "Use this for capacity selectors and fill controls. Draw two curved crests and translate the fill vertically inside the rounded clip.",
  },
  tags: ["button", "wave", "liquid"],
  params: [
    slider("height", "波峰高度", "Wave height", "px", 4, 20, 2, defaults.height),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "用两段弧线画波峰，沿纵轴移动整层填色并裁切在圆角内。",
    en: "Draw two curved crests and translate the fill vertically inside the rounded clip.",
  },
  boundary: {
    zh: "填色层不能挡住标签或接管点击。",
    en: "Keep the label visible and the fill layer transparent to input.",
  },
});
