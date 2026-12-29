import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const floatingLabelInputSpec: EffectSpec = {
  slug: "floating-label-input",
  status: "live",
  category: "layout",
  name: {
  zh: "浮动标签输入框",
  en: "Floating Label Input",
},
  tagline: {
  zh: "聚焦输入框时标签向上浮起并缩小，输入内容后保持浮动，清空失焦后落回原位",
  en: "Focusing lifts the label, typing keeps it up, and clearing then blurring returns it to rest",
},
  stageHint: {
  zh: "点按输入框并输入文字，再清空并移开焦点",
  en: "Press the field, type, clear it, then move focus away",
},
  description: {
  zh: "用于登录和订阅表单。标签同时充当占位文字，聚焦或已有内容时上移到输入框上缘，输入框高度不跳动，错误提示在下方预留稳定位置。",
  en: "For sign-in and signup forms. The label doubles as a placeholder. Focus or existing content moves it to the top edge while input height stays fixed and the error area keeps reserved space.",
},
  tags: ["input", "label", "form", "focus"],
  params: [
    slider("offset", "上浮距离", "Lift distance", "px", 10, 20, 2, 14),
    slider("duration", "浮动时长", "Float duration", "ms", 140, 360, 20, 220),
    slider("labelSize", "标签字号", "Floated size", "px", 11, 14, 1, 12),
  ],
  stacks: interactionStacks("FloatingLabelInput", "floating-label-input", {
    zh: "输入框可用 Tab 聚焦，Enter 切换保存状态，标签通过 label for 关联，错误信息用 aria-describedby 关联并在状态变化时播报。输入为空时失焦，标签落回；输入非空时失焦，标签留在上方。快速聚焦失焦不出现重影或文字重叠。",
    en: "Reach the field with Tab, toggle saved state with Enter, bind the label through for, and connect errors through aria-describedby with announced changes. An empty field returns its label on blur while a filled field keeps it up. Quick focus changes create no ghost labels or overlap.",
  }),
  sourcePath: "components/effects/FloatingLabelInput.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按输入框并输入文字，再清空并移开焦点，聚焦时标签上移并缩到 labelSize，输入期间保持浮动；清空失焦后标签在 duration 内回到框内原位置。",
      "输入为空时失焦，标签落回；输入非空时失焦，标签留在上方。快速聚焦失焦不出现重影或文字重叠。",
      "输入框可用 Tab 聚焦，Enter 切换保存状态，标签通过 label for 关联，错误信息用 aria-describedby 关联并在状态变化时播报。",
      "把 offset 设为 20px、labelSize 设为 14px 时浮起标签不超出输入框顶部边界，窄舞台不裁切，减少动态效果时直接切换标签位置。",
      "点按输入框并输入文字，再清空并移开焦点后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，聚焦时标签上移并缩到 labelSize，输入期间保持浮动；清空失焦后标签在 duration 内回到框内原位置。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the field, type, clear it, then move focus away: on focus the label lifts and scales down to labelSize, stays up while filled, then returns within duration after clearing and blurring.",
      "An empty field returns its label on blur while a filled field keeps it up. Quick focus changes create no ghost labels or overlap.",
      "Reach the field with Tab, toggle saved state with Enter, bind the label through for, and connect errors through aria-describedby with announced changes.",
      "At 20px lift and 14px label text, the floated label stays above the field inside the stage, and reduced motion changes its position immediately.",
      "Repeat the action quickly after press the field, type, clear it, then move focus away. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and on focus the label lifts and scales down to labelSize, stays up while filled, then returns within duration after clearing and blurring.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
