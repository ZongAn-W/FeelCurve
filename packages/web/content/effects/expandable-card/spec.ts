import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "expandable-card";
export const expandableCardSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "卡片展开详情", en: "Expandable Card" },
  tagline: {
    zh: "点按封面，卡片横向展开，标题移到简介上方",
    en: "Press the cover to widen the card and move its title above the summary",
  },
  description: {
    zh: "在旅行列表里就地查看路线简介。点按封面，卡片横向展开，标题移到简介上方。",
    en: "Preview a route within a travel list. Press the cover to widen the card and move its title above the summary.",
  },
  stageHint: {
    zh: "点按封面展开，再点一次或按 Escape 收起",
    en: "Press the cover to expand. Press again or use Escape to close",
  },
  tags: ["cover", "details", "共享展开"],
  params: [
    slider("width", "详情宽度", "Detail width", "px", 220, 292, 8, defaults.width),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("ExpandableCard", slug, {
    zh: "复用同一封面和标题节点，收起后简介从辅助技术中隐藏。",
    en: "Reuse the cover and title nodes. Hide the collapsed description from assistive technology.",
  }),
  sourcePath: "components/effects/ExpandableCard.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "展开 1 张封面，按 Escape 收回，标题与封面回到原位。",
      "Enter 或空格切换展开状态，aria-expanded 同步。",
      "复用同一封面和标题节点，收起后简介从辅助技术中隐藏。",
      "详情宽度调到 220px 后，标题和简介仍在封面右侧。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Expand one cover. Press Escape to restore the title and cover to their original positions.",
      "Enter or Space toggles the card and updates aria-expanded.",
      "Reuse the cover and title nodes. Hide the collapsed description from assistive technology.",
      "Set the open width to 220px. The title and summary stay to the right of the cover.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
