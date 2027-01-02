import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: textRepulsionSpec, instructions } = interactiveSpec({
  slug: "text-repulsion",
  component: "TextRepulsion",
  category: "text",
  input: "button",
  name: { zh: "鼠标文字排斥", en: "Text Repulsion" },
  tagline: {
    zh: "划过文字，靠近指针的字符向两侧让开",
    en: "Move across the word to push nearby characters aside",
  },
  description: {
    zh: "适用于互动标题和字标试玩。在 72px 范围内按距离线性减弱偏移，最大偏移为 push 像素。",
    en: "Use this for interactive headlines and wordmark previews. Reduce displacement linearly within 72px of the pointer, capped at push pixels.",
  },
  tags: ["pointer", "repel", "letters"],
  params: [
    slider("push", "排斥距离", "Repulsion distance", "px", 8, 40, 4, defaults.push),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "在 72px 范围内按距离线性减弱偏移，最大偏移为 push 像素。用一层底色承托文字，保留避让范围。舞台外围不另加描边。",
    en: "Reduce displacement linearly within 72px of the pointer, capped at push pixels. Use one background behind the letters and keep the repulsion area intact. Leave the stage unframed.",
  },
  boundary: {
    zh: "移出或失焦时所有字符回到原位。",
    en: "Return every letter to its original slot on exit or blur.",
  },
});
