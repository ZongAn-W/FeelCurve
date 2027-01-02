import { componentPrompt } from "../shared/component-prompt";
import { characterCounterSpec } from "./spec";
export const buildCharacterCounterPrompt = componentPrompt(characterCounterSpec, {
  geometry: {
    zh: "用 Intl.Segmenter 的 grapheme 模式计数，进度为 min(1, 字数 / limit)。输入区不加边框，用填充底色区分默认、聚焦和超限；进度条为 5px 圆角实心条，超过 80% 后向暖色过渡，超出后标记 aria-invalid 并保留全文。",
    en: "Count graphemes with Intl.Segmenter and set progress to min(1, count / limit). Use a borderless filled surface for the default, focused, and over-limit states. Draw a 5px rounded solid bar that warms past 80% and mark overflow with aria-invalid while preserving the full text.",
  },
  behavior: [
    {
      zh: "支持键盘换行、撤销和粘贴，用 aria-describedby 关联字数。",
      en: "Support line breaks, undo, and paste. Associate the count using aria-describedby.",
    },
    {
      zh: "达到上限仍有效，多一个字符才提示，删回上限后清除错误。",
      en: "Allow exactly the limit. Flag one extra character and clear the warning when back at the limit.",
    },
    {
      zh: "进度条、背景和字数颜色共用 duration 毫秒过渡，开启减少动态效果时跳过过渡。",
      en: "Transition the bar, background, and count for duration milliseconds, and skip transitions for reduced motion.",
    },
  ],
  avoid: {
    zh: "字符数与数据库占用的字节数不同。",
    en: "A character count cannot predict database storage in bytes.",
  },
});
