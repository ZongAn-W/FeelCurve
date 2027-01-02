import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: clickRippleSpec, instructions } = interactiveSpec({
  slug: "click-ripple",
  component: "ClickRipple",
  category: "pointer",
  input: "button",
  name: { zh: "点击水波纹", en: "Click Ripple" },
  tagline: {
    zh: "点按按钮，圆形波纹从落点向外扩散",
    en: "Tap to spread a circular ripple from the contact point",
  },
  description: {
    zh: "适用于触屏按键和工具按钮。相对按钮边界计算落点，把圆从零放大到 size 像素后淡出。",
    en: "Use this for touch controls and tool buttons. Measure the hit within the button, expand the circle to size pixels, and fade it out.",
  },
  tags: ["button", "ripple", "press"],
  params: [
    slider("size", "波纹直径", "Ripple diameter", "px", 120, 320, 20, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "相对按钮边界计算落点，把圆从零放大到 size 像素后淡出。用高对比实底衬托从点击点扩散的波纹。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Measure the hit within the button, expand the circle to size pixels, and fade it out. Set the ripple against a high-contrast solid button. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "键盘触发时从中心扩散，圆形始终裁切在按钮内。",
    en: "Center keyboard ripples and clip them to the button.",
  },
});
