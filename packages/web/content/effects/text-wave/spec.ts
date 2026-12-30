import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: textWaveSpec, instructions } = interactiveSpec({
  slug: "text-wave",
  component: "TextWave",
  category: "text",
  input: "playback",
  name: { zh: "文字波浪", en: "Text Wave" },
  tagline: {
    zh: "字符上下起伏形成行波，点按可暂停",
    en: "Letters rise and fall in a traveling wave that pauses on tap",
  },
  description: {
    zh: "适用于等待提示和节日问候。每个字符的纵向偏移等于 height 乘以正弦值，相邻相位差为 0.7 弧度。",
    en: "Use this for wait messages and seasonal greetings. Multiply height by the sine of the phase and offset adjacent letters by 0.7 radians.",
  },
  tags: ["wave", "letters", "loop"],
  params: [
    slider("height", "波幅", "Wave height", "px", 4, 24, 2, defaults.height),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "每个字符的纵向偏移等于 height 乘以正弦值，相邻相位差为 0.7 弧度。",
    en: "Multiply height by the sine of the phase and offset adjacent letters by 0.7 radians.",
  },
  boundary: {
    zh: "字符占位宽度保持不变，暂停后可从当前相位恢复。",
    en: "Keep letter widths fixed and resume from the paused phase.",
  },
});
