import { componentPrompt } from "../shared/component-prompt";
import { progressStepsSpec } from "./spec";

export const buildProgressStepsPrompt = componentPrompt(progressStepsSpec, {
  geometry: {
    zh: "步骤条水平排布，节点直径 nodeSize，连接线位于节点中心高度、粗 2px，最后一个节点右侧不留线，下方按钮保持固定高度。",
    en: "Lay steps out horizontally. Nodes are nodeSize wide, the 2px connector aligns with their center, and no line extends past the last node. Keep button height unchanged.",
  },
  behavior: [
    {
      zh: "动画进行中连续点按上一步或下一步时，以最后一步为准，连线与节点状态保持一致且不回退过头。",
      en: "Rapid presses of back or next settle on the latest step with connectors and nodes matching and no overshoot.",
    },
    {
      zh: "节点用文字标明当前与已完成状态，上一步与下一步按钮可用 Tab 聚焦并由 Enter 触发，aria-current 标在当前步骤。",
      en: "Label current and completed steps in text, make the buttons reachable by Tab and Enter, and mark the active step with aria-current.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不自动跳步，也不在连接线动画期间改变步骤条宽度。示例只提供本地步骤内容和上一步与下一步按钮，不校验表单。",
    en: "The demo never advances on its own and changes no step row width during connector motion. The demo supplies local step copy plus back and next buttons and validates no fields.",
  },
});
