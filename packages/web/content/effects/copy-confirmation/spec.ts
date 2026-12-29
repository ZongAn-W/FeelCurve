import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const copyConfirmationSpec: EffectSpec = {
  slug: "copy-confirmation",
  status: "live",
  category: "pointer",
  name: {
  zh: "复制成功变形",
  en: "Copy Confirmation Button",
},
  tagline: {
  zh: "点按复制后图标变成对勾，短暂停留再回到复制图标",
  en: "Press copy to morph the icon into a check, hold briefly, then return to copy",
},
  stageHint: {
  zh: "点按复制按钮并允许剪贴板写入",
  en: "Press the copy button and allow clipboard access",
},
  description: {
  zh: "适合代码片段与邀请码按钮。复制成功后描边图标切换为对勾，重复点击会重置停留计时，失败时保持原图标。",
  en: "For code snippets and invite codes. A successful copy switches the outlined icon to a check, repeated clicks reset the hold timer, and failures keep the original icon.",
},
  tags: ["button", "copy", "success", "feedback"],
  params: [
    slider("holdMs", "对勾停留", "Check hold", "ms", 600, 2400, 100, 1200),
    slider("morphMs", "变形时长", "Morph duration", "ms", 180, 500, 20, 280),
    slider("iconSize", "图标尺寸", "Icon size", "px", 16, 28, 2, 20),
  ],
  stacks: interactionStacks("CopyConfirmation", "copy-confirmation", {
    zh: "按钮可用 Enter 和空格触发，并在状态变化时更新 aria-label。剪贴板写入失败时立即恢复原图标，不进入成功状态。",
    en: "Trigger the button with Enter and Space, and update its aria-label when the state changes. If clipboard access fails, restore the original icon immediately without showing success.",
  }),
  sourcePath: "components/effects/CopyConfirmation.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按复制按钮并允许剪贴板写入，图标描边变成对勾，停留 holdMs 后恢复文字和复制图标。",
      "剪贴板写入失败时立即恢复原图标，不进入成功状态。",
      "按钮可用 Enter 和空格触发，并在状态变化时更新 aria-label。",
      "连续按压五次且 holdMs 设为最大，最后一次点击后重新计时并只恢复一次。",
      "点按复制按钮并允许剪贴板写入后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，图标描边变成对勾，停留 holdMs 后恢复文字和复制图标。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press the copy button and allow clipboard access: the icon morphs into a check, stays for holdMs, then returns to the label and copy icon.",
      "If clipboard access fails, restore the original icon immediately without showing success.",
      "Trigger the button with Enter and Space, and update its aria-label when the state changes.",
      "With holdMs at its maximum, five rapid presses restart the timer from the final press and restore the icon once.",
      "Repeat the action quickly after press the copy button and allow clipboard access. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the icon morphs into a check, stays for holdMs, then returns to the label and copy icon.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
