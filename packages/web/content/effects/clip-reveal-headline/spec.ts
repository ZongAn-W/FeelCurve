import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const clipRevealHeadlineSpec: EffectSpec = {
  slug: "clip-reveal-headline",
  status: "live",
  category: "text",
  name: {
  zh: "拖动分割标题",
  en: "Drag Clip Headline",
},
  tagline: {
  zh: "在标题上左右拖动，分割线两侧显示不同配色的同一句话",
  en: "Drag across the headline to compare two color treatments of the same phrase on either side of a divider",
},
  stageHint: {
  zh: "按住手柄或标题区域左右拖动",
  en: "Drag the handle or headline left and right",
},
  description: {
  zh: "用于对比主题或双面品牌词。标题底层为深色，另一层为强调色并按分割位置裁切，拖动时分割线与文字边缘同步，布局尺寸保持不变。",
  en: "For theme comparisons and two-tone brand words. A dark base sits under an accent layer clipped at the divider. Dragging moves the divider and clip together without changing layout size.",
},
  tags: ["text", "clip", "reveal", "drag"],
  params: [
    slider("split", "初始分割", "Initial split", "%", 30, 70, 5, 50),
    slider("lineWidth", "分割线宽", "Divider width", "px", 1, 4, 1, 2),
    slider("handleSize", "手柄尺寸", "Handle size", "px", 18, 32, 2, 24),
  ],
  stacks: interactionStacks("ClipRevealHeadline", "clip-reveal-headline", {
    zh: "标题区域可聚焦，左右方向键每次移动 5%，Home 回初始位置，aria-valuenow 表示分割百分比。拖动中按 Escape 或触发 pointercancel 时分割线回到初始 split 位置，不影响点击选择。",
    en: "Focus the headline, move by 5% with arrow keys, reset with Home, and expose the split percentage through aria-valuenow. Escape or pointercancel during a drag returns the divider to split without blocking text selection.",
  }),
  sourcePath: "components/effects/ClipRevealHeadline.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "按住手柄或标题区域左右拖动，分割线跟手移动，右侧强调层随分割线展开或收缩，两侧文字始终对齐。",
      "拖动中按 Escape 或触发 pointercancel 时分割线回到初始 split 位置，不影响点击选择。",
      "标题区域可聚焦，左右方向键每次移动 5%，Home 回初始位置，aria-valuenow 表示分割百分比。",
      "把 split 设为 70%、handleSize 设为 32px 时手柄不被舞台裁切，两层文字在窄舞台都不换行，减少动态效果时直接跳到新位置。",
      "按住手柄或标题区域左右拖动后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，分割线跟手移动，右侧强调层随分割线展开或收缩，两侧文字始终对齐。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag the handle or headline left and right: the divider tracks the pointer, the accent layer widens or narrows with it, and both text layers stay aligned.",
      "Escape or pointercancel during a drag returns the divider to split without blocking text selection.",
      "Focus the headline, move by 5% with arrow keys, reset with Home, and expose the split percentage through aria-valuenow.",
      "At 70% split and a 32px handle, the handle stays fully visible, both layers keep one line in the compact stage, and reduced motion jumps directly.",
      "Repeat the action quickly after drag the handle or headline left and right. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the divider tracks the pointer, the accent layer widens or narrows with it, and both text layers stay aligned.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
