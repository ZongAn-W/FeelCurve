import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "directional-reveal";
export const directionalRevealSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "方向揭幕", en: "Directional Reveal" },
  tagline: {
    zh: "从哪一侧移入，说明层就从哪一侧滑入",
    en: "Enter from any edge to slide the caption in from that side",
  },
  description: {
    zh: "在摄影网格里查看作品说明。从哪一侧移入，说明层就从哪一侧滑入。",
    en: "Read captions in a photo grid. Enter from any edge to slide the caption in from that side.",
  },
  stageHint: {
    zh: "从不同方向移入移出，触屏点按切换",
    en: "Enter and leave from different edges, or tap to toggle",
  },
  tags: ["hover", "mask", "方向揭幕"],
  params: [
    slider("travel", "遮罩行程", "Mask travel", "%", 100, 140, 5, defaults.travel),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("DirectionalReveal", slug, {
    zh: "触屏点按切换，反向移动时从当前遮罩位置继续。",
    en: "Tap to toggle. Reverse an active animation from its current position.",
  }),
  sourcePath: "components/effects/DirectionalReveal.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从左移入、上方离开，遮罩先从左侧进入，再向上退出，连续做 2 次。",
      "键盘聚焦显示说明，Escape 或失焦收起。",
      "触屏点按切换，反向移动时从当前遮罩位置继续。",
      "从右侧进入后从下方离开，遮罩从右移入并向下退出。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Enter from the left and exit at the top twice. The overlay follows both edges each time.",
      "Keyboard focus reveals the caption. Escape or blur hides it.",
      "Tap to toggle. Reverse an active animation from its current position.",
      "Enter on the right and exit at the bottom. The mask slides in from the right and out below.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
