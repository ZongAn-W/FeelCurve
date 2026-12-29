import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "character-counter";
export const characterCounterSpec: EffectSpec = {
  slug,
  status: "live",
  category: "text",
  name: { zh: "多行字数反馈", en: "Character Counter" },
  tagline: {
    zh: "输入文字时进度条增长，超过上限显示超出的字数",
    en: "Type to fill a meter and see how many characters exceed the limit",
  },
  description: {
    zh: "写个人简介时预估还能输入多少字。输入文字时进度条增长，超过上限显示超出的字数。",
    en: "Check space while writing a profile bio. Type to fill a meter and see how many characters exceed the limit.",
  },
  stageHint: {
    zh: "输入一段文字，试试调低字数上限",
    en: "Type a note and try lowering the character limit",
  },
  tags: ["textarea", "grapheme", "多行输入与字数反馈"],
  params: [
    slider("limit", "字数上限", "Character limit", "", 20, 120, 10, defaults.limit),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("CharacterCounter", slug, {
    zh: "达到上限仍有效，多一个字符才提示，删回上限后清除错误。",
    en: "Allow exactly the limit. Flag one extra character and clear the warning when back at the limit.",
  }),
  sourcePath: "components/effects/CharacterCounter.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "输入 1 个表情和 2 个字，显示 3，删除表情后剩 2。",
      "支持键盘换行、撤销和粘贴，用 aria-describedby 关联字数。",
      "达到上限仍有效，多一个字符才提示，删回上限后清除错误。",
      "输入 21 个字后将上限从 60 调到 20，提示超出 1 字且内容不变。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Type one emoji and two letters to see 3. Remove the emoji to get 2.",
      "Support line breaks, undo, and paste. Associate the count using aria-describedby.",
      "Allow exactly the limit. Flag one extra character and clear the warning when back at the limit.",
      "Type 21 characters and lower the limit from 60 to 20. Keep the full text and report one over.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
