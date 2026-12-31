import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "pull-cord-switch";
export const pullCordSwitchSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "拉绳灯开关", en: "Pull Cord Switch" },
  tagline: {
    zh: "向下拉灯绳，达到距离后松手切换灯光",
    en: "Pull down and release past the threshold to toggle the lamp",
  },
  description: {
    zh: "斜拉灯绳，绳端随手指偏转。拉到触发距离后松手，灯绳摆回原位，灯泡和周围的光一起变化。",
    en: "The cord follows your hand sideways as you pull. Release at the threshold to switch the lamp and its glow as the cord swings back.",
  },
  stageHint: {
    zh: "下拉灯绳后松手，或聚焦灯绳按空格",
    en: "Pull the cord and release, or focus it and press Space",
  },
  tags: ["lamp", "toggle", "拉绳台灯开关", "toggle"],
  params: [
    slider("threshold", "触发距离", "Pull threshold", "px", 16, 64, 4, defaults.threshold),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("PullCordSwitch", slug, {
    zh: "拖回阈值内、失焦或 Escape 时收绳，不切换。忽略松手后的合成点击。",
    en: "Retract without toggling on retreat, blur, or Escape. Ignore the pointer click after release.",
  }),
  sourcePath: "components/effects/PullCordSwitch.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "下拉 35px 松手灯不亮，36px 松手亮灯，再拉一次关闭。",
      "按 Enter 或空格切换，按住 Enter 只切换一次。aria-checked 对应亮灭。",
      "拖回阈值内、失焦或 Escape 时收绳，不切换。忽略松手后的合成点击。",
      "触发距离设为 64px 后下拉 36px，松手保持原状态。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Release at 35px to leave the lamp off, at 36px to turn it on, and pull again to turn it off.",
      "Enter or Space toggles the lamp. Holding Enter toggles it once. Match aria-checked to the light.",
      "Retract without toggling on retreat, blur, or Escape. Ignore the pointer click after release.",
      "Raise the threshold to 64px. A 36px pull leaves the switch unchanged.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
