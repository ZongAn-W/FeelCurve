import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: hourglassFlipSpec, instructions } = interactiveSpec({
  slug: "hourglass-flip",
  component: "HourglassFlip",
  category: "layout",
  input: "button",
  name: { zh: "翻转沙漏", en: "Hourglass Flip" },
  tagline: {
    zh: "点按翻转沙漏，沙粒从上半部流到下半部",
    en: "Flip the glass to pour sand from top to bottom",
  },
  description: {
    zh: "适用于轮次切换和等待反馈。每次转动半圈，用互补比例缩放上下沙堆。",
    en: "Use this for round changes and wait indicators. Rotate half a turn and scale the two sand piles by complementary fractions.",
  },
  tags: ["timer", "sand", "clock"],
  params: [
    slider("thickness", "线条粗细", "Line width", "px", 1, 5, 1, defaults.thickness),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "每次转动半圈，用互补比例缩放上下沙堆。",
    en: "Rotate half a turn and scale the two sand piles by complementary fractions.",
  },
  boundary: {
    zh: "连续翻转 2 次，最后沙堆仍落在下方。",
    en: "After two flips the sand still settles at the bottom.",
  },
});
