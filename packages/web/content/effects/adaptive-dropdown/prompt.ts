import { componentPrompt } from "../shared/component-prompt";
import { adaptiveDropdownSpec } from "./spec";

export const buildAdaptiveDropdownPrompt = componentPrompt(adaptiveDropdownSpec, {
  geometry: {
    zh: "导航一行排开，触发器高 36px，面板放在下方 6px 处，宽为 width 且最大不超过舞台宽度，靠近右缘时让面板右对齐。导航用实色标明当前项，菜单用轻阴影浮起。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Lay nav triggers in one row at 36px tall. Place the panel 6px below, width wide but never wider than the stage, right-aligning it near the right edge. Use a solid active tab and a soft shadow under the menu. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  behavior: [
    {
      zh: "快速连续切换时以最后选择的项为准，中间面板不叠加或闪烁。",
      en: "When switching rapidly, the final choice wins without stacked or flashing panels.",
    },
    {
      zh: "用左右方向键移动触发项，Enter 或空格开合面板，Escape 关闭并把焦点还给触发器。",
      en: "Use Left and Right to move between triggers, Enter or Space to toggle, and Escape to close and refocus the trigger.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不做路径跳转，也不把菜单渲染到舞台可见区域之外。示例只演示三项导航与各自菜单，不负责路由跳转。",
    en: "The demo performs no navigation and keeps the menu inside the visible stage. The demo covers three nav items and their menus without routing.",
  },
});
