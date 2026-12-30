import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: liquidTextMorphSpec, instructions } = interactiveSpec({
  slug: "liquid-text-morph",
  component: "LiquidTextMorph",
  category: "text",
  input: "button",
  name: { zh: "文字液态变形", en: "Liquid Text Morph" },
  tagline: {
    zh: "点按文字，前后两个词模糊交融再变清晰",
    en: "Tap to blend two words through a soft blur and bring the new one into focus",
  },
  description: {
    zh: "适用于短词替换和状态标题。两层文字居中叠放，交叉淡化时先增大再减小模糊半径。",
    en: "Use this for word swaps and status headings. Center both words in one cell and peak the blur during the crossfade.",
  },
  tags: ["blur", "morph", "typography"],
  params: [
    slider("blur", "模糊半径", "Blur radius", "px", 4, 20, 2, defaults.blur),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "两层文字居中叠放，交叉淡化时先增大再减小模糊半径。",
    en: "Center both words in one cell and peak the blur during the crossfade.",
  },
  boundary: {
    zh: "静止时仅一个词可见，读屏只读当前词。",
    en: "Show one word at rest and expose only the active word to screen readers.",
  },
});
