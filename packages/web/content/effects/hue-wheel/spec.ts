import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "hue-wheel";
export const hueWheelSpec: EffectSpec = {
  slug,
  status: "live",
  category: "pointer",
  name: { zh: "色相圆环", en: "Hue Wheel" },
  tagline: {
    zh: "沿圆环拖动，中心色块和角度一起变化",
    en: "Drag around the ring to change the center color and angle",
  },
  description: {
    zh: "为插画挑选色相时可以连续跨过红色。沿圆环拖动，中心色块和角度一起变化。",
    en: "Sweep through red while choosing a hue for an illustration. Drag around the ring to change the center color and angle.",
  },
  stageHint: {
    zh: "沿圆环拖动，或用方向键逐度调整",
    en: "Drag around the ring or use arrow keys for single degrees",
  },
  tags: ["hue", "picker", "hsl", "色相圆环", "slider"],
  params: [
    slider("thickness", "环宽", "Ring width", "px", 10, 26, 2, defaults.thickness),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("HueWheel", slug, {
    zh: "距中心不足 4px 时保留原角度，松手才提交，Escape 撤销预览。",
    en: "Keep the original angle within 4px of center. Commit on release and cancel the preview with Escape.",
  }),
  sourcePath: "components/effects/HueWheel.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从 359° 加 1° 回到 0°，反向一步回到 359°。",
      "方向键每次移动 1°，Home 和 End 定位到 0° 和 359°。",
      "距中心不足 4px 时保留原角度，松手才提交，Escape 撤销预览。",
      "将环宽改为 26px，指针标记的中心距外沿 13px。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Step up from 359° to 0° and back down to 359°.",
      "Arrow keys move 1°. Home and End select 0° and 359°.",
      "Keep the original angle within 4px of center. Commit on release and cancel the preview with Escape.",
      "At a ring width of 26px the marker center sits 13px from the outer edge.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
