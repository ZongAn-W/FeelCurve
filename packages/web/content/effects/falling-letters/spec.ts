import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: fallingLettersSpec, instructions } = interactiveSpec({
  slug: "falling-letters",
  component: "FallingLetters",
  category: "text",
  input: "button",
  name: { zh: "文字重力掉落", en: "Falling Letters" },
  tagline: {
    zh: "点按单词，字母依次掉落并在底部弹起",
    en: "Tap a word to drop its letters in sequence and bounce them off the baseline",
  },
  description: {
    zh: "适用于标题退场和单词拼读。按索引延迟 35ms，加速下落 drop 像素，再回弹四分之一高度。",
    en: "Use this for title exits and spelling practice. Delay each letter by 35ms, accelerate through drop pixels, and bounce a quarter of the distance.",
  },
  tags: ["gravity", "letters", "drop"],
  params: [
    slider("drop", "下落距离", "Drop distance", "px", 20, 64, 4, defaults.drop),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按索引延迟 35ms，加速下落 drop 像素，再回弹四分之一高度。中性底色衬托文字下落，保留裁切高度。舞台外围不另加描边。",
    en: "Delay each letter by 35ms, accelerate through drop pixels, and bounce a quarter of the distance. Use a neutral base for falling letters and retain the clipping height. Leave the stage unframed.",
  },
  boundary: {
    zh: "再次点按恢复整行，字符顺序不变。",
    en: "Restore the row in its original order on the next tap.",
  },
});
