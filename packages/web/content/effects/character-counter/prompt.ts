import { componentPrompt } from "../shared/component-prompt";
import { characterCounterSpec } from "./spec";
export const buildCharacterCounterPrompt = componentPrompt(characterCounterSpec, {
  geometry: {
    zh: "用 Intl.Segmenter 的 grapheme 模式计数，进度为 min(1, 字数 / limit)。超出后标记 aria-invalid，保留全文。",
    en: "Count graphemes with Intl.Segmenter and set progress to min(1, count / limit). Mark overflow with aria-invalid and preserve the full text.",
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
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "字符数与数据库占用的字节数不同。",
    en: "A character count cannot predict database storage in bytes.",
  },
});
