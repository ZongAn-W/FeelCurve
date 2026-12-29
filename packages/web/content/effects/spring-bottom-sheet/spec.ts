import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const springBottomSheetSpec: EffectSpec = {
  slug: "spring-bottom-sheet",
  status: "live",
  category: "layout",
  name: {
  zh: "弹性底部抽屉",
  en: "Spring Bottom Sheet",
},
  tagline: {
  zh: "拖动把手在三种停靠高度间移动，松手后吸附到最近一档",
  en: "Drag the handle between three stops and release to settle on the nearest one",
},
  stageHint: {
  zh: "按住把手上下拖动",
  en: "Drag the handle up or down",
},
  description: {
  zh: "适合移动端筛选或详情面板。抽屉跟手移动，松手后按距离和速度吸附到收起、半开或展开位置，并保留容器内的滚动区域。",
  en: "For mobile filters and detail panels. The sheet follows the pointer, settles at closed, half, or full height, and keeps its inner scroll area usable.",
},
  tags: ["sheet", "drag", "spring", "layout"],
  params: [
    slider("snapCount", "吸附档数", "Snap stops", "", 2, 4, 1, 3),
    slider("stiffness", "弹簧刚度", "Spring stiffness", "", 120, 500, 10, 280),
    slider("damping", "阻尼", "Damping", "", 10, 45, 1, 24),
  ],
  stacks: interactionStacks("SpringBottomSheet", "spring-bottom-sheet", {
    zh: "聚焦把手后可用上下方向键切换档位，并把当前档位写入可见文本。拖动中按 Escape 或指针离开舞台时，抽屉回到起始档位。",
    en: "Focus the handle to change stops with the up and down arrow keys, and expose the current stop as visible text. Escape or leaving the stage mid-drag returns the sheet to its starting stop.",
  }),
  sourcePath: "components/effects/SpringBottomSheet.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "按住把手上下拖动，抽屉随指针移动并吸附到最近档位。",
      "拖动中按 Escape 或指针离开舞台时，抽屉回到起始档位。",
      "聚焦把手后可用上下方向键切换档位，并把当前档位写入可见文本。",
      "把 stiffness 与 damping 调到两端，抽屉仍停在合法档位且不越过舞台。",
      "按住把手上下拖动后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，抽屉随指针移动并吸附到最近档位。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Drag the handle up or down: the sheet follows the pointer and settles on the nearest stop.",
      "Escape or leaving the stage mid-drag returns the sheet to its starting stop.",
      "Focus the handle to change stops with the up and down arrow keys, and expose the current stop as visible text.",
      "At both ends of stiffness and damping, the sheet still lands on a valid stop inside the stage.",
      "Repeat the action quickly after drag the handle up or down. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the sheet follows the pointer and settles on the nearest stop.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
