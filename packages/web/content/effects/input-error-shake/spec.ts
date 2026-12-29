import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const inputErrorShakeSpec: EffectSpec = {
  slug: "input-error-shake",
  status: "live",
  category: "text",
  name: {
  zh: "输入错误抖动",
  en: "Input Error Shake",
},
  tagline: {
  zh: "提交无效内容时输入框横向抖动，并保留原值和光标位置",
  en: "Submit invalid text to shake the field sideways while keeping its value and caret",
},
  stageHint: {
  zh: "在空输入或缺少 @ 的内容上提交表单",
  en: "Submit an empty field or text without an @",
},
  description: {
  zh: "用于邮箱或验证码表单校验。抖动只移动输入框外壳，错误文字保持可读，再次提交会重新开始短促的横向摆动。",
  en: "For email and code validation. Only the field shell shakes, the error message stays readable, and another invalid submit restarts the short horizontal motion.",
},
  tags: ["form", "validation", "shake", "input"],
  params: [
    slider("shakes", "抖动次数", "Shake swings", "", 2, 6, 1, 3),
    slider("amp", "抖动幅度", "Shake amplitude", "px", 4, 20, 2, 10),
    slider("duration", "抖动时长", "Shake duration", "ms", 180, 700, 20, 420),
  ],
  stacks: interactionStacks("InputErrorShake", "input-error-shake", {
    zh: "按 Enter 提交，按 Escape 清除错误，错误提示通过 aria-describedby 关联。输入内容改变时立即停止抖动，保留已有字符和选区。",
    en: "Enter submits, Escape clears the error, and aria-describedby links the field to the error text. Editing the field stops the shake immediately and keeps existing characters and selection.",
  }),
  sourcePath: "components/effects/InputErrorShake.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在空输入或缺少 @ 的内容上提交表单，输入框横向摆动 shakes 次并逐渐收窄，错误文字同时出现。",
      "输入内容改变时立即停止抖动，保留已有字符和选区。",
      "按 Enter 提交，按 Escape 清除错误，错误提示通过 aria-describedby 关联。",
      "把 amp 设为 20px 且 shakes 设为 6，输入框两端仍留在舞台内，错误文字不被位移。",
      "在空输入或缺少 @ 的内容上提交表单后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，输入框横向摆动 shakes 次并逐渐收窄，错误文字同时出现。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Submit an empty field or text without an @: the field swings sideways shakes times with fading amplitude while the error text appears.",
      "Editing the field stops the shake immediately and keeps existing characters and selection.",
      "Enter submits, Escape clears the error, and aria-describedby links the field to the error text.",
      "At 20px amplitude and six swings, the field stays inside the stage and the error text does not move.",
      "Repeat the action quickly after submit an empty field or text without an @. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the field swings sideways shakes times with fading amplitude while the error text appears.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
