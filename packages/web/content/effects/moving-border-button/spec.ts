import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const movingBorderButtonSpec: EffectSpec = {
  slug: "moving-border-button",
  status: "live",
  category: "pointer",
  name: {
  zh: "流光边框按钮",
  en: "Moving Border Button",
},
  tagline: {
  zh: "悬停、聚焦或点按时，一束光沿按钮边框持续绕行",
  en: "Hover, focus, or press to send a beam of light continuously around the button border",
},
  stageHint: {
  zh: "把指针移到按钮上或让按钮获得焦点",
  en: "Hover over the button or focus it",
},
  description: {
  zh: "适合主行动按钮。内侧实心面板遮住中心，锥形渐变只从边框露出，不同宽高下光束保持完整一圈。",
  en: "For primary actions. A solid inner panel covers the center so only a conic gradient rim shows, and the beam completes one seamless loop at any button size.",
},
  tags: ["button", "border", "hover", "gradient"],
  params: [
    slider("speed", "绕行周期", "Orbit period", "s", 1, 8, 0.5, 3),
    slider("thickness", "边框厚度", "Border thickness", "px", 2, 6, 1, 3),
    slider("corner", "圆角半径", "Corner radius", "px", 6, 20, 2, 12),
  ],
  stacks: interactionStacks("MovingBorderButton", "moving-border-button", {
    zh: "按 Tab 聚焦后光束从焦点环外侧经过，按 Enter 可触发按钮。页面切到后台时暂停绕行，返回后从暂停角度继续。",
    en: "Tab focus shows the beam outside the focus ring and Enter activates the button. Pause the orbit while the page is hidden and resume from the same angle.",
  }),
  sourcePath: "components/effects/MovingBorderButton.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针移到按钮上或让按钮获得焦点，一束亮光沿边框绕行，移开指针并失去焦点后平滑停下。",
      "页面切到后台时暂停绕行，返回后从暂停角度继续。",
      "按 Tab 聚焦后光束从焦点环外侧经过，按 Enter 可触发按钮。",
      "把 thickness 设为 6px 且 corner 设为 6px，完整绕行一周后四个角都不露出渐变。",
      "把指针移到按钮上或让按钮获得焦点后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，一束亮光沿边框绕行，移开指针并失去焦点后平滑停下。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Hover over the button or focus it: a bright beam travels around the border and stops smoothly when hover and focus end.",
      "Pause the orbit while the page is hidden and resume from the same angle.",
      "Tab focus shows the beam outside the focus ring and Enter activates the button.",
      "At 6px thickness and 6px corners, one full orbit leaves no gradient leaking through any corner.",
      "Repeat the action quickly after hover over the button or focus it. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and a bright beam travels around the border and stops smoothly when hover and focus end.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
