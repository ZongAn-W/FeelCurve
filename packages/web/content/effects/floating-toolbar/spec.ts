import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: floatingToolbarSpec, instructions } = interactiveSpec({
  slug: "floating-toolbar",
  component: "FloatingToolbar",
  category: "layout",
  input: "button",
  name: { zh: "悬浮操作栏", en: "Floating Toolbar" },
  tagline: {
    zh: "点按选中图片，悬浮工具栏从下方升起",
    en: "Select the picture to bring up a floating toolbar",
  },
  description: {
    zh: "适用于图片编辑和画布工具。工具栏从下方 20px 处淡入，工具之间留出 gap 像素。",
    en: "Use this for photo editing and canvas tools. Fade the bar in from 20px below and leave gap pixels between tools.",
  },
  tags: ["toolbar", "selection", "tools"],
  params: [
    slider("gap", "工具间距", "Tool gap", "px", 4, 16, 2, defaults.gap),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "工具栏从下方 20px 处淡入，工具之间留出 gap 像素。图片边缘直接裁切，浮层和按键用明度区分。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Fade the bar in from 20px below and leave gap pixels between tools. Clip the image directly and separate the floating keys from their tray by tone. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "取消选择后隐藏工具栏，隐藏的工具不能获得焦点。",
    en: "Hide the tools on deselection and remove them from keyboard navigation.",
  },
});
