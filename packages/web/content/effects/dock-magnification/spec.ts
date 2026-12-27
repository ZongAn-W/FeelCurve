import { componentStacks, pendingVerification, slider } from "../shared/component-stacks";
import type { EffectSpec } from "../types";
import { DOCK } from "./constants";

const slug = "dock-magnification";

export const dockMagnificationSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "Dock 图标放大", en: "Dock Magnification" },
  tagline: {
    zh: "划过工具栏，靠近指针的图标依次放大，两侧图标随之让位",
    en: "Glide across the dock to magnify nearby icons and move their neighbors aside",
  },
  description: {
    zh: "适合绘图工具栏或应用启动栏。图标离指针越近，放大幅度越大。调小影响半径可以只突出一项，调大后更多图标会一起起伏。",
    en: "For drawing tools and app launchers, use a small radius to emphasize one tool or a wider radius to bring nearby icons into the motion. Each icon grows from its bottom edge.",
  },
  stageHint: {
    zh: "划过图标或按 Tab 逐个聚焦，点击选中工具",
    en: "Slide across the icons or press Tab to focus each tool. Click to select.",
  },
  tags: ["dock", "magnify", "icons", "toolbar", "spring", "工具栏"],
  params: [
    slider("size", "基础尺寸", "Base size", "px", 28, 64, 2, DOCK.size),
    slider("magnification", "最大倍率", "Max scale", "×", 1, 3, 0.1, DOCK.magnification),
    slider("radius", "影响半径", "Radius", "px", 60, 280, 5, DOCK.radius),
    slider("stiffness", "弹簧刚度", "Stiffness", "", 80, 600, 10, DOCK.stiffness),
    slider("damping", "阻尼", "Damping", "", 8, 50, 1, DOCK.damping),
  ],
  stacks: componentStacks("DockMagnification", slug, {
    react: {
      zh: "每个工具用 motion.button，初次渲染关闭入场动画，目标 x 和 scale 共用弹簧配置。",
      en: "Use a motion.button for each tool. Disable the initial animation and share the spring settings for x and scale.",
    },
    vue: {
      zh: "用 computed 计算布局，逐帧更新工具的平移和缩放，在卸载时断开 ResizeObserver。",
      en: "Compute the layout with computed, step translation and scale each frame, and disconnect ResizeObserver on unmount.",
    },
    vanilla: {
      zh: "监听容器宽度变化，逐帧推进每个按钮的弹簧。destroy() 关闭观察器和动画。",
      en: "Observe container width and integrate each button spring per frame. Stop observation and animation in destroy().",
    },
    gsap: {
      zh: "用 gsap.ticker 计算位置和倍率的弹簧，用 quickSetter 变换按钮。停止后移除回调。",
      en: "Use gsap.ticker to integrate the position and scale springs, then quickSetter to transform each button. Remove the ticker when idle.",
    },
  }),
  sourcePath: "components/effects/DockMagnification.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "静止时图标等大，放大时底边仍对齐。",
      "空间充足时，指针正下方的图标达到最大倍率。",
      "距离相同的图标倍率相同，影响半径外的目标倍率为 1。",
      "窄屏下首尾图标仍可操作，工具栏不撑宽页面。",
      "Tab 逐项聚焦，按 Enter 或空格选中且只有一项 aria-pressed 为 true。",
      "指针移出、触摸取消或焦点离开时图标恢复原尺寸。",
      "开启 prefers-reduced-motion 后关闭放大和位移，仍能选择工具。",
    ],
    en: [
      "Icons are equal at rest and keep a common baseline as they grow.",
      "With enough room, the icon directly under the pointer reaches the configured maximum.",
      "Equidistant icons have equal scale. The target scale outside the radius is 1.",
      "Both end icons remain usable on narrow screens without widening the page.",
      "Tab visits each button. Enter or Space selects it with exactly one aria-pressed set to true.",
      "Icons reset on pointer leave, touch cancellation, or blur.",
      "With prefers-reduced-motion enabled, selection still works without magnification or movement.",
    ],
  },
  previewWidth: 340,
  previewParams: { size: 36, radius: 95 },
};
