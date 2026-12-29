import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const progressStepsSpec: EffectSpec = {
  slug: "progress-steps",
  status: "live",
  category: "layout",
  name: {
  zh: "步骤条推进",
  en: "Progress Steps",
},
  tagline: {
  zh: "点按下一步，连接线从左向右画出，当前节点放大并显示勾号",
  en: "Press next to draw the connector rightward, enlarge the active node, and show a check",
},
  stageHint: {
  zh: "点按下一步推进一个步骤",
  en: "Press next to advance one step",
},
  description: {
  zh: "用于结账和引导流程。已完成节点显示对勾，当前节点高亮，尚未到达的节点保持低对比度，步骤内容在下方同步切换。",
  en: "For checkout and onboarding. Done steps show checks, the current step is highlighted, upcoming steps stay subdued, and the content below changes with the step.",
},
  tags: ["steps", "progress", "connector", "navigation"],
  params: [
    slider("steps", "步骤数量", "Step count", "", 3, 5, 1, 4),
    slider("lineMs", "连线时长", "Line duration", "ms", 240, 600, 20, 380),
    slider("nodeSize", "节点直径", "Node diameter", "px", 24, 36, 4, 28),
  ],
  stacks: interactionStacks("ProgressSteps", "progress-steps", {
    zh: "节点用文字标明当前与已完成状态，上一步与下一步按钮可用 Tab 聚焦并由 Enter 触发，aria-current 标在当前步骤。动画进行中连续点按上一步或下一步时，以最后一步为准，连线与节点状态保持一致且不回退过头。",
    en: "Label current and completed steps in text, make the buttons reachable by Tab and Enter, and mark the active step with aria-current. Rapid presses of back or next settle on the latest step with connectors and nodes matching and no overshoot.",
  }),
  sourcePath: "components/effects/ProgressSteps.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "点按下一步推进一个步骤，当前节点放大并出现勾号，连接线在 lineMs 内从左向右画到新节点，下方内容同步切换。",
      "动画进行中连续点按上一步或下一步时，以最后一步为准，连线与节点状态保持一致且不回退过头。",
      "节点用文字标明当前与已完成状态，上一步与下一步按钮可用 Tab 聚焦并由 Enter 触发，aria-current 标在当前步骤。",
      "把 steps 设为 5、nodeSize 设为 36px 时，窄舞台内节点与标签不重叠，最后一步的下一步按钮为禁用状态。",
      "点按下一步推进一个步骤后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，当前节点放大并出现勾号，连接线在 lineMs 内从左向右画到新节点，下方内容同步切换。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Press next to advance one step: the current node grows with a check, the connector draws to it within lineMs, and content below switches.",
      "Rapid presses of back or next settle on the latest step with connectors and nodes matching and no overshoot.",
      "Label current and completed steps in text, make the buttons reachable by Tab and Enter, and mark the active step with aria-current.",
      "At five steps and 36px nodes, nodes and labels avoid overlap in the compact stage, and Next is disabled on the final step.",
      "Repeat the action quickly after press next to advance one step. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the current node grows with a check, the connector draws to it within lineMs, and content below switches.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
