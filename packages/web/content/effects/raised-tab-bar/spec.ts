import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: raisedTabBarSpec, instructions } = interactiveSpec({
  slug: "raised-tab-bar",
  component: "RaisedTabBar",
  category: "layout",
  input: "button",
  name: { zh: "底部导航凸起", en: "Raised Tab Bar" },
  tagline: {
    zh: "点按底部导航，选中的图标抬起并带动底色移动",
    en: "Select a tab to lift its icon and move the highlight underneath",
  },
  description: {
    zh: "适用于手机导航和工具切换。三个等宽入口共用一个圆形底色，按序号移动整格。",
    en: "Use this for mobile navigation and tool switching. Use a single round highlight across three equal slots and move it one slot per index.",
  },
  tags: ["navigation", "tabs", "mobile"],
  params: [
    slider("lift", "抬升距离", "Lift distance", "px", 6, 26, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "三个等宽入口共用一个圆形底色，按序号移动整格。加宽底栏，选中图标随圆形底托上移。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Use a single round highlight across three equal slots and move it one slot per index. Widen the bar and lift the selected icon with its circular backing. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "只抬起当前图标，切换时点击区域不移动。",
    en: "Raise only the active icon and keep hit areas fixed.",
  },
});
