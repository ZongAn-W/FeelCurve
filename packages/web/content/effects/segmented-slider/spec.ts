import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const segmentedSliderSpec: EffectSpec = {
  slug: "segmented-slider",
  status: "live",
  category: "pointer",
  name: {
  zh: "分段滑块",
  en: "Segmented Slider",
},
  tagline: {
  zh: "拖动滑块后松手会自动吸附到最近的分段中心",
  en: "Drag the knob and release to snap it to the nearest segment center",
},
  stageHint: {
  zh: "按住滑块拖向相邻分段并松手",
  en: "Drag the knob toward a neighbor and release",
},
  description: {
  zh: "适合三到五个档位的模式选择。滑块在拖动时跟随指针，松手后选择最近分段并吸附，当前档位文字同步更新。",
  en: "For mode pickers with three to five stops. The knob follows the pointer, and release selects and snaps to the nearest stop while the current label updates.",
},
  tags: ["segmented", "slider", "thumb", "drag"],
  params: [
    slider("duration", "吸附时长", "Snap duration", "ms", 160, 480, 20, 260),
    slider("segments", "分段数量", "Segment count", "", 3, 5, 1, 4),
    slider("height", "滑块高度", "Knob height", "px", 28, 40, 2, 34),
  ],
  stacks: interactionStacks("SegmentedSlider", "segmented-slider", {
    zh: "聚焦滑块后用左右方向键切换分段，Home 与 End 到首尾，aria-valuenow 同步档位。未移动就松手，或触发 pointercancel 与 Escape 时，滑块回到原分段中心且档位不变。",
    en: "Focus the knob, switch with arrow keys and Home or End, and keep aria-valuenow in sync. Releasing without moving, pointercancel, or Escape returns the knob to its original center and keeps the level.",
  }),
  sourcePath: "components/effects/SegmentedSlider.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "按住滑块拖向相邻分段并松手，松手后滑块在 duration 内吸附到最近的分段中心，上方文字同步显示该档位。",
      "未移动就松手，或触发 pointercancel 与 Escape 时，滑块回到原分段中心且档位不变。",
      "聚焦滑块后用左右方向键切换分段，Home 与 End 到首尾，aria-valuenow 同步档位。",
      "segments 设为 5、height 设为 40px 时滑块在窄舞台内不溢出，拖到另一端松手只落在最后一段。",
      "按住滑块拖向相邻分段并松手后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，松手后滑块在 duration 内吸附到最近的分段中心，上方文字同步显示该档位。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag the knob toward a neighbor and release: within duration the knob snaps to the closest segment center and the label above shows that level.",
      "Releasing without moving, pointercancel, or Escape returns the knob to its original center and keeps the level.",
      "Focus the knob, switch with arrow keys and Home or End, and keep aria-valuenow in sync.",
      "At five segments and 40px height, the knob never overflows the compact stage, and dragging to the far end lands on the last segment.",
      "Repeat the action quickly after drag the knob toward a neighbor and release. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and within duration the knob snaps to the closest segment center and the label above shows that level.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
