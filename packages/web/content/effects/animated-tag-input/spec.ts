import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const animatedTagInputSpec: EffectSpec = {
  slug: "animated-tag-input",
  status: "live",
  category: "text",
  name: {
  zh: "标签输入与删除",
  en: "Animated Tag Input",
},
  tagline: {
  zh: "输入后按 Enter 添加标签，删除时其余标签平滑补位",
  en: "Type and press Enter to add a tag. Removed tags close the gap smoothly",
},
  stageHint: {
  zh: "输入标签文字后按 Enter，再删除其中一个标签",
  en: "Type a tag, press Enter, then remove one existing tag",
},
  description: {
  zh: "用于文章标签与筛选条件。标签按加入顺序排列，达到 maxTags 后输入框给出限制提示，输入法组字期间不会误提交。",
  en: "For article labels and filters. Tags keep insertion order, reaching maxTags shows a limit message, and IME composition does not trigger submission.",
},
  tags: ["input", "tags", "form", "chips"],
  params: [
    slider("maxTags", "标签上限", "Tag limit", "", 3, 6, 1, 4),
    slider("enterMs", "入场时长", "Enter duration", "ms", 200, 600, 20, 320),
    slider("gap", "标签间距", "Tag gap", "px", 4, 12, 2, 6),
  ],
  stacks: interactionStacks("AnimatedTagInput", "animated-tag-input", {
    zh: "Tab 聚焦输入框，Backspace 在空输入时删除最后一个标签，每个删除按钮可用键盘触发。中文输入法组字时按 Enter 只确认候选词，不创建标签；空文本和纯空格不提交。",
    en: "Tab to the field, Backspace on an empty field removes the last tag, and each remove button is keyboard accessible. During Chinese IME composition Enter confirms the candidate without adding a tag, and empty or whitespace-only text is ignored.",
  }),
  sourcePath: "components/effects/AnimatedTagInput.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "输入标签文字后按 Enter，再删除其中一个标签，新标签缩放淡入，删除后其余标签在 enterMs 内平滑补位。",
      "中文输入法组字时按 Enter 只确认候选词，不创建标签；空文本和纯空格不提交。",
      "Tab 聚焦输入框，Backspace 在空输入时删除最后一个标签，每个删除按钮可用键盘触发。",
      "把 maxTags 设为 6 并连续添加，其中标签换行后不挤开输入框，达到上限后提示可读。",
      "输入标签文字后按 Enter，再删除其中一个标签后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，新标签缩放淡入，删除后其余标签在 enterMs 内平滑补位。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Type a tag, press Enter, then remove one existing tag: the new tag scales and fades in, and remaining tags close the gap within enterMs after a removal.",
      "During Chinese IME composition Enter confirms the candidate without adding a tag, and empty or whitespace-only text is ignored.",
      "Tab to the field, Backspace on an empty field removes the last tag, and each remove button is keyboard accessible.",
      "At six tags, wrapping never shifts the input field, and the limit message stays readable.",
      "Repeat the action quickly after type a tag, press enter, then remove one existing tag. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the new tag scales and fades in, and remaining tags close the gap within enterMs after a removal.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
