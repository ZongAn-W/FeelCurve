import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "mood-slider";
export const moodSliderSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "心情滑块", en: "Mood Slider" },
  tagline: {
    zh: "拖动评分滑块，表情从皱眉变成微笑",
    en: "Slide the rating to turn a frown into a smile",
  },
  description: {
    zh: "收集一次服务后的五级满意度。拖动评分滑块，表情从皱眉变成微笑。",
    en: "Collect a five-point satisfaction rating after a service. Slide the rating to turn a frown into a smile.",
  },
  stageHint: {
    zh: "拖动滑块，比较 1 分和 5 分的表情",
    en: "Move the slider to compare the faces at 1 and 5",
  },
  tags: ["rating", "emoji", "心情滑块", "slider"],
  params: [
    slider("curve", "嘴角弧度", "Smile depth", "px", 4, 16, 2, defaults.curve),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("MoodSlider", slug, {
    zh: "用原生滑块读出评分和满分。快速从 5 分切回 1 分时，底色和嘴型从当前画面过渡到 1 分。",
    en: "Use a native range and announce the score out of 5. When switching quickly from 5 to 1, animate the fill and mouth from their current appearance to the final score.",
  }),
  sourcePath: "components/effects/MoodSlider.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从 3 分调到 5 分，平嘴变笑脸，1 分时变为皱眉。",
      "聚焦滑块后按方向键逐分调整，Home 和 End 到首尾。",
      "用原生滑块读出评分和满分。快速从 5 分切回 1 分时，底色和嘴型从当前画面过渡到 1 分。",
      "将弧度从 4px 改到 16px，3 分时嘴型保持水平，5 分时笑容加深。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Move from 3 to 5 to turn a flat mouth into a smile. At 1 the face frowns.",
      "Focus the range and change one point per arrow key. Home and End reach the limits.",
      "Use a native range and announce the score out of 5. When switching quickly from 5 to 1, animate the fill and mouth from their current appearance to the final score.",
      "Raise depth from 4px to 16px. The mouth stays flat at 3 and curves more at 5.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
