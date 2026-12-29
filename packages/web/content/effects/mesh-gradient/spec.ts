import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const meshGradientSpec: EffectSpec = {
  slug: "mesh-gradient",
  status: "live",
  category: "layout",
  name: {
  zh: "流体渐变背景",
  en: "Mesh Gradient Backdrop",
},
  tagline: {
  zh: "多团色块缓慢漂移并彼此融合，点按画面暂停或继续",
  en: "Several color clouds drift and blend slowly. Tap the panel to pause or resume",
},
  stageHint: {
  zh: "点按渐变背景暂停，再次点按继续",
  en: "Tap the backdrop to pause and tap again to resume",
},
  description: {
  zh: "用于登录页和内容封面的背景层。多个柔和径向色团按不同周期移动，容器裁切溢出，文字放在独立的清晰层上。",
  en: "For sign-in pages and cover backdrops. Soft radial color clouds move on different cycles, overflow stays clipped, and foreground text sits on a separate layer.",
},
  tags: ["background", "gradient", "mesh", "canvas"],
  params: [
    slider("speed", "漂移周期", "Drift period", "s", 4, 24, 1, 10),
    slider("scale", "色块缩放", "Color scale", "", 1.2, 3, 0.1, 1.8),
    slider("blur", "模糊半径", "Blur radius", "px", 24, 80, 4, 48),
  ],
  stacks: interactionStacks("MeshGradient", "mesh-gradient", {
    zh: "舞台可通过 Tab 聚焦，按 Enter 或空格切换暂停并更新可访问名称。页面隐藏时停止帧循环，回到前台后不补算离屏期间的时间。",
    en: "Make the stage tabbable, toggle pause with Enter or Space, and update its accessible label. Stop the frame loop while the page is hidden and do not replay elapsed hidden time on return.",
  }),
  sourcePath: "components/effects/MeshGradient.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按渐变背景暂停，再次点按继续，色团停在当前坐标，恢复时从同一位置继续漂移。",
      "页面隐藏时停止帧循环，回到前台后不补算离屏期间的时间。",
      "舞台可通过 Tab 聚焦，按 Enter 或空格切换暂停并更新可访问名称。",
      "把 speed 设为 4s、blur 设为 80px，圆角边缘外不出现色块，暂停前后颜色位置一致。",
      "点按渐变背景暂停，再次点按继续后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，色团停在当前坐标，恢复时从同一位置继续漂移。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Tap the backdrop to pause and tap again to resume: the color clouds freeze in place and continue from the same positions on resume.",
      "Stop the frame loop while the page is hidden and do not replay elapsed hidden time on return.",
      "Make the stage tabbable, toggle pause with Enter or Space, and update its accessible label.",
      "At a 4s period and 80px blur, color stays clipped by the rounded edges and pause holds positions exactly.",
      "Repeat the action quickly after tap the backdrop to pause and tap again to resume. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the color clouds freeze in place and continue from the same positions on resume.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
