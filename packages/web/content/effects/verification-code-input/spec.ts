import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "verification-code-input";
export const verificationCodeInputSpec: EffectSpec = {
  slug,
  status: "live",
  category: "text",
  name: { zh: "验证码输入框", en: "Verification Code Input" },
  tagline: {
    zh: "输入数字时焦点框前移，第六位填满后依次上跳",
    en: "Type digits to advance the highlight and lift all six on completion",
  },
  description: {
    zh: "在登录表单中一次粘贴完整的六位数字。输入数字时焦点框前移，第六位填满后依次上跳。",
    en: "Paste six digits into a sign-in form in one step. Type digits to advance the highlight and lift all six on completion.",
  },
  stageHint: {
    zh: "输入或粘贴六位示例数字",
    en: "Enter or paste six sample digits",
  },
  tags: ["otp", "pin", "验证码"],
  params: [
    slider("lift", "完成抬升", "Digit lift", "px", 2, 12, 2, defaults.lift),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("VerificationCodeInput", slug, {
    zh: "使用数字键盘提示和可访问名称，退格后取消完成高亮。",
    en: "Request a numeric keyboard and provide a label. Clear the completion highlight on backspace.",
  }),
  sourcePath: "components/effects/VerificationCodeInput.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "粘贴 12a34567 只保留 123456，退格一次恢复到 5 位。",
      "Tab 只停一次，退格和粘贴沿用原生编辑操作。",
      "使用数字键盘提示和可访问名称，退格后取消完成高亮。",
      "粘贴 000123 后保留开头的三个零，填满前不播放完成动画。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Paste 12a34567 to keep 123456. Backspace leaves five digits.",
      "Use a single tab stop and preserve native backspace and paste.",
      "Request a numeric keyboard and provide a label. Clear the completion highlight on backspace.",
      "Paste 000123 and preserve all three leading zeros. The bounce starts only when all cells are full.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
