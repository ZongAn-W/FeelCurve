import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: numberStepperSpec, instructions } = interactiveSpec({
  slug: "number-stepper",
  component: "NumberStepper",
  category: "text",
  input: "button",
  name: { zh: "数字步进器", en: "Number Stepper" },
  tagline: {
    zh: "点按加减号，数字按增减方向滚入",
    en: "Press plus or minus to roll the next number in from the matching direction",
  },
  description: {
    zh: "适用于人数选择和页码调整。从 5 开始，每次增减 step，结果限制在 0 到 99。",
    en: "Use this for guest counts and page selection. Start at five, change by step, and clamp results between zero and 99.",
  },
  tags: ["number", "quantity", "stepper"],
  params: [
    slider("step", "数值步长", "Step size", "", 1, 5, 1, defaults.step),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "面板和加减键用深浅不同的灰色区分，不加边框。从 5 开始，每次增减 step，结果限制在 0 到 99。",
    en: "Use distinct neutral fills for the panel and keys without borders. Start at five, change by step, and clamp results between zero and 99.",
  },
  boundary: {
    zh: "到达上下限后禁用对应按键，连续操作不漏计。",
    en: "Disable the matching button at each bound and count rapid presses once each.",
  },
});
