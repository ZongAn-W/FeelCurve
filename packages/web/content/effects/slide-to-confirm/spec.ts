import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const slideToConfirmSpec: EffectSpec = {
  slug: "slide-to-confirm",
  status: "live",
  category: "pointer",
  name: {
  zh: "滑动确认按钮",
  en: "Slide to Confirm",
},
  tagline: {
  zh: "拖动手柄越过阈值完成确认，提前松手则弹回起点",
  en: "Drag the handle past the threshold to confirm. Releasing earlier springs it back",
},
  stageHint: {
  zh: "拖动圆形手柄越过 distance 阈值后松手",
  en: "Drag the round knob past distance and release",
},
  description: {
  zh: "适合删除或付款等需要明确动作的操作。手柄跟随指针，越过 distance 百分比后锁定一次确认，键盘也能提交。",
  en: "For deliberate actions such as deletion or payment. The knob tracks the pointer, crossing the distance percentage confirms exactly once, and the keyboard can submit too.",
},
  tags: ["button", "slider", "confirm", "drag"],
  params: [
    slider("distance", "确认阈值", "Confirm threshold", "%", 60, 100, 5, 90),
    slider("springMs", "回弹时长", "Return duration", "ms", 200, 700, 20, 420),
    slider("height", "轨道高度", "Track height", "px", 44, 64, 2, 52),
  ],
  stacks: interactionStacks("SlideToConfirm", "slide-to-confirm", {
    zh: "聚焦手柄后按 End 或右方向键可完成确认，按 Home 复位，aria-valuenow 同步位置。未到阈值就松手，或拖动中按 Escape、触发 pointercancel 时，手柄在 springMs 内回弹到左端且不确认。",
    en: "Focus the knob and press End or Right to confirm, Home to reset, keeping aria-valuenow in sync. Releasing before the threshold, pressing Escape, or a pointercancel returns the knob to the left within springMs without confirming.",
  }),
  sourcePath: "components/effects/SlideToConfirm.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "拖动圆形手柄越过 distance 阈值后松手，手柄停到右端并显示已确认，一次手势只计数一次。",
      "未到阈值就松手，或拖动中按 Escape、触发 pointercancel 时，手柄在 springMs 内回弹到左端且不确认。",
      "聚焦手柄后按 End 或右方向键可完成确认，按 Home 复位，aria-valuenow 同步位置。",
      "把 distance 设为 100% 时拖到头才确认，把 height 设为 64px 时手柄仍完全留在轨道内。",
      "拖动圆形手柄越过 distance 阈值后松手后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，手柄停到右端并显示已确认，一次手势只计数一次。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag the round knob past distance and release: the knob rests at the right end with a confirmed label, counting one submission per gesture.",
      "Releasing before the threshold, pressing Escape, or a pointercancel returns the knob to the left within springMs without confirming.",
      "Focus the knob and press End or Right to confirm, Home to reset, keeping aria-valuenow in sync.",
      "At 100% distance only the far end confirms, and at 64px height the knob stays fully inside the track.",
      "Repeat the action quickly after drag the round knob past distance and release. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the knob rests at the right end with a confirmed label, counting one submission per gesture.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
