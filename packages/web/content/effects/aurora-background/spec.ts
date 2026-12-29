import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const auroraBackgroundSpec: EffectSpec = {
  slug: "aurora-background",
  status: "live",
  category: "layout",
  name: {
  zh: "极光背景",
  en: "Aurora Background",
},
  tagline: {
  zh: "几层半透明光带缓慢起伏，横向拖动可改变光带倾斜方向",
  en: "Layered translucent light bands ripple slowly. Drag sideways to tilt their direction",
},
  stageHint: {
  zh: "在画面上按住并左右拖动",
  en: "Drag horizontally across the panel",
},
  description: {
  zh: "用于深色头图或登录侧栏。光带沿平滑曲线上下起伏，拖动只改变倾斜角，离开指针后保持当前方向并继续流动。",
  en: "For dark hero sections and sign-in sidebars. Each band follows a smooth undulating curve. A horizontal drag tilts the whole field, which keeps its angle while flowing.",
},
  tags: ["background", "aurora", "gradient", "canvas"],
  params: [
    slider("speed", "流动周期", "Flow period", "s", 6, 30, 2, 14),
    slider("bands", "光带层数", "Band count", "", 2, 5, 1, 3),
    slider("height", "光带高度", "Band height", "%", 30, 80, 5, 55),
  ],
  stacks: interactionStacks("AuroraBackground", "aurora-background", {
    zh: "聚焦舞台后用左右方向键调整倾角，并在文字中显示当前角度。拖动中按 Escape 或触发 pointercancel 时，倾角回到拖动前的值。",
    en: "Focus the stage and tilt it with the left and right arrow keys while showing the current angle. Escape or pointercancel during a drag restores the previous tilt.",
  }),
  sourcePath: "components/effects/AuroraBackground.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "在画面上按住并左右拖动，所有光带一起倾斜，松手后保持新角度继续起伏。",
      "拖动中按 Escape 或触发 pointercancel 时，倾角回到拖动前的值。",
      "聚焦舞台后用左右方向键调整倾角，并在文字中显示当前角度。",
      "把 bands 设为 5、height 设为 80% 并拖到最大倾角，光带覆盖舞台且圆角外没有残留。",
      "在画面上按住并左右拖动后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，所有光带一起倾斜，松手后保持新角度继续起伏。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag horizontally across the panel: every band tilts together and keeps flowing at the new angle after release.",
      "Escape or pointercancel during a drag restores the previous tilt.",
      "Focus the stage and tilt it with the left and right arrow keys while showing the current angle.",
      "At five bands and 80% height with maximum tilt, the bands still cover the panel with nothing outside the rounded corners.",
      "Repeat the action quickly after drag horizontally across the panel. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and every band tilts together and keeps flowing at the new angle after release.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
