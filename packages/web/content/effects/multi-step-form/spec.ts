import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: multiStepFormSpec, instructions } = interactiveSpec({
  slug: "multi-step-form",
  component: "MultiStepForm",
  category: "layout",
  input: "button",
  name: { zh: "多步骤表单", en: "Multi-Step Form" },
  tagline: {
    zh: "逐步选择偏好，前进和返回时内容反向滑动",
    en: "Choose preferences and slide in opposite directions on forward and back",
  },
  description: {
    zh: "适用于偏好问卷和初次设置。保留两次选择，在第三屏汇总，返回时反向过渡。",
    en: "Use this for preference surveys and initial setup. Keep both choices for the third screen and reverse the transition on return.",
  },
  tags: ["layout", "form", "wizard"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "保留两次选择，在第三屏汇总，返回时反向过渡。选项用青绿色标记，返回键减淡，下一步用高对比实底。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Keep both choices for the third screen and reverse the transition on return. Fill the selection with teal, mute Back, and give Next a contrasting solid fill. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "从第 3 屏返回第 2 屏保留原选项。",
    en: "Returning from step three preserves the second answer.",
  },
});
