import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "holographic-card";
export const holographicCardSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "全息镭射卡片", en: "Holographic Card" },
  tagline: {
    zh: "横移指针，彩色反光扫过卡面，圆章反向转动",
    en: "Move across the pass to sweep the foil and rotate its seal in reverse",
  },
  description: {
    zh: "给展览电子票加上随手势变化的反光。横移指针，彩色反光扫过卡面，圆章反向转动。",
    en: "Add responsive foil to a digital exhibition pass. Move across the pass to sweep the foil and rotate its seal in reverse.",
  },
  stageHint: {
    zh: "在票面左右滑动，或按左右方向键",
    en: "Swipe across the pass or use the left and right arrow keys",
  },
  tags: ["foil", "iridescence", "全息通行证"],
  params: [
    slider("shine", "反光强度", "Glare opacity", "%", 20, 100, 10, defaults.shine),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("HolographicCard", slug, {
    zh: "移出、取消触摸或失焦后复位，文字层保持静止。",
    en: "Reset on exit, touch cancellation, or blur. Keep the text layer still.",
  }),
  sourcePath: "components/effects/HolographicCard.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从左侧移到右侧，彩色反光越过圆章，离开后回到 50% 中点。",
      "左右键每次移动 10%，Escape 回到中心。",
      "移出、取消触摸或失焦后复位，文字层保持静止。",
      "反光强度调到 20% 时，票面文字的透明度保持不变。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Move left to right. The foil reflection crosses the seal and returns to 50% on exit.",
      "Arrow keys move 10% horizontally. Escape centers the reflection.",
      "Reset on exit, touch cancellation, or blur. Keep the text layer still.",
      "Lower glare to 20%. The pass text keeps its original opacity.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
