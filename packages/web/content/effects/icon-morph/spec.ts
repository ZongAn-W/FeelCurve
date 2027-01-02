import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: iconMorphSpec, instructions } = interactiveSpec({
  slug: "icon-morph",
  component: "IconMorph",
  category: "pointer",
  input: "button",
  name: { zh: "图标形态切换", en: "Icon Morph" },
  tagline: {
    zh: "点按菜单图标，三条横线合成关闭符号",
    en: "Tap the menu icon to fold three lines into a close symbol",
  },
  description: {
    zh: "适用于菜单开关和筛选面板。上下两条线移到中心后分别旋转正负 angle 度，隐藏中线。",
    en: "Use this for menu controls and filter panels. Center the outer strokes, rotate them in opposite directions by angle, and hide the middle stroke.",
  },
  tags: ["button", "menu", "lines"],
  params: [
    slider("angle", "交叉角度", "Cross angle", "°", 30, 60, 5, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "上下两条线移到中心后分别旋转正负 angle 度，隐藏中线。放大实心圆角键，让图标路径保持清晰。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Center the outer strokes, rotate them in opposite directions by angle, and hide the middle stroke. Enlarge the solid rounded button and keep the morphing strokes distinct. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "再次点按还原三条平行线，按钮大小保持不变。",
    en: "Restore three parallel strokes on the next tap without resizing the button.",
  },
});
