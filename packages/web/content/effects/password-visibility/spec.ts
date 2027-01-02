import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: passwordVisibilitySpec, instructions } = interactiveSpec({
  slug: "password-visibility",
  component: "PasswordVisibility",
  category: "pointer",
  input: "button",
  name: { zh: "密码显示切换", en: "Password Visibility Toggle" },
  tagline: {
    zh: "点眼睛逐字查看示例密码，到时自动隐藏",
    en: "Tap the eye to reveal the sample one character at a time before it hides automatically",
  },
  description: {
    zh: "登录表单里，圆点依次变成示例字符。按 Escape、移开焦点或等倒计时结束即可遮住。",
    en: "Reveal a sample password one character at a time. Escape, focus loss, or the timer masks it again.",
  },
  tags: ["toggle", "visibility", "input"],
  params: [
    slider("angle", "图标转角", "Icon rotation", "°", 15, 90, 5, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("stagger", "逐字间隔", "Character delay", "ms", 0, 80, 5, defaults.stagger),
    slider("rise", "揭示位移", "Reveal travel", "px", 0, 16, 2, defaults.rise),
    slider("timeout", "自动隐藏", "Auto-hide delay", "s", 2, 12, 1, defaults.timeout),
  ],
  geometry: {
    zh: "面板、密码区和眼睛按钮用不同底色区分，不加边框。仅用 Lake4826 作示例。斜线旋转 angle 度，字符按 stagger 间隔升起 rise 像素，timeout 秒后反向遮住。失焦或按 Escape 重新隐藏，隐藏时读屏只读状态。",
    en: "Use distinct fills for the panel, password field, and eye button without borders. Use only the sample Lake4826. Rotate the slash by angle and raise each character by rise pixels at stagger intervals. Mask in reverse after timeout seconds. Hide on blur or Escape and announce only the status when masked.",
  },
  boundary: {
    zh: "仅使用固定示例，隐藏时读屏不朗读明文。",
    en: "Use a fixed sample and keep the hidden value out of the accessible name.",
  },
});
