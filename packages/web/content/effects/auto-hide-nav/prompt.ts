import { componentPrompt } from "../shared/component-prompt";
import { scrollBounds } from "../shared/scroll";
import { autoHideNavSpec } from "./spec";

export const buildAutoHideNavPrompt = componentPrompt(autoHideNavSpec, {
  geometry: {
    zh: "将 scrollTop 限制在有效范围内。可见时记录最低滚动值，从该值下滚达到 threshold 后收起。隐藏时记录最高值，从该值上滚达到 threshold 后显示。切换时重设基准，回到顶部强制显示。标题栏独立底色，徒步路线用留白分行。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Clamp scrollTop to its valid range. While visible, hide after moving threshold pixels down from the minimum. While hidden, show after moving threshold pixels up from the maximum. Reset the baseline on each switch and always show at the top. Give the sticky header its own tone and separate trail rows with spacing. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [scrollBounds, {
    zh: "导航使用 sticky 和 top: 0。用 ease-out 在 translateY(0) 与 translateY(-100%) 间切换，收起用 hideMs，显示用 showMs。键盘焦点进入时立即显示，焦点离开前保持可见。",
    en: "Use sticky positioning at top: 0. Transition between translateY(0) and translateY(-100%) with ease-out, using hideMs to hide and showMs to reveal. Reveal instantly on keyboard focus and stay visible until focus leaves.",
  }],
  avoid: {
    zh: "不要用单次滚轮增量判断方向，也不要切换 display 或卸载导航。",
    en: "Do not rely on individual wheel deltas, toggle display, or unmount the navigation.",
  },
});
