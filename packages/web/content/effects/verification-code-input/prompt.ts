import { componentPrompt } from "../shared/component-prompt";
import { verificationCodeInputSpec } from "./spec";
export const buildVerificationCodeInputPrompt = componentPrompt(verificationCodeInputSpec, {
  geometry: {
    zh: "用一个文本输入接收数字，过滤非 ASCII 数字后保留前六位。六个等宽格不加边框，当前格用蓝紫色底。填满后全部改用青绿色底，按 duration/5 的间隔依次上移 lift 像素并复位。",
    en: "Use one text input. Filter to ASCII digits and keep the first six. Use six equal borderless cells. Tint the active cell indigo and all six teal when full. Stagger a lift-pixel bounce by duration/5 on completion.",
  },
  behavior: [
    {
      zh: "Tab 只停一次，退格和粘贴沿用原生编辑操作。",
      en: "Use a single tab stop and preserve native backspace and paste.",
    },
    {
      zh: "使用数字键盘提示和可访问名称，退格后取消完成高亮。",
      en: "Request a numeric keyboard and provide a label. Clear the completion highlight on backspace.",
    },
    {
      zh: "过渡使用 duration 毫秒，开启减少动态效果时跳过过渡。",
      en: "Use duration in milliseconds for transitions and skip them for reduced motion.",
    },
  ],
  avoid: {
    zh: "填满只表示长度达标，验证结果由服务端返回。",
    en: "A full field only indicates length. Validate codes on the server.",
  },
});
