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
    zh: "点按眼睛图标，在圆点与示例文字间切换",
    en: "Press the eye to switch between dots and sample text",
  },
  description: {
    zh: "适用于登录表单和口令预览。图标旋转 angle 度，等宽字符在原位置交叉淡化。",
    en: "Use this for sign-in forms and passphrase previews. Rotate the icon by angle and crossfade monospaced characters in place.",
  },
  tags: ["toggle", "visibility", "input"],
  params: [
    slider("angle", "图标转角", "Icon rotation", "°", 15, 90, 5, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "图标旋转 angle 度，等宽字符在原位置交叉淡化。",
    en: "Rotate the icon by angle and crossfade monospaced characters in place.",
  },
  boundary: {
    zh: "仅使用固定示例，隐藏时读屏不朗读明文。",
    en: "Use a fixed sample and keep the hidden value out of the accessible name.",
  },
});
