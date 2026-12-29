import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "image-comparison";
export const imageComparisonSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "图片对比滑块", en: "Image Comparison Slider" },
  tagline: {
    zh: "拖动分界线，在彩色原图和黑白版本之间滑动对比",
    en: "Drag the divider to compare a color image with its grayscale version",
  },
  description: {
    zh: "检查照片滤镜对同一处细节的影响。拖动分界线，在彩色原图和黑白版本之间滑动对比。",
    en: "Compare a photo detail before and after applying a filter. Drag the divider to compare a color image with its grayscale version.",
  },
  stageHint: {
    zh: "拖动分界线，或用方向键逐步对比",
    en: "Drag the divider or compare with arrow keys",
  },
  tags: ["before", "after", "wipe", "前后对比滑杆"],
  params: [
    slider("size", "手柄直径", "Handle diameter", "px", 24, 48, 4, defaults.size),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("ImageComparison", slug, {
    zh: "横拖时允许纵向滚动，松手保留位置，Escape 和指针取消还原分界线。",
    en: "Allow vertical scrolling during horizontal drags. Release to keep the position or restore it on Escape or pointer cancellation.",
  }),
  sourcePath: "components/effects/ImageComparison.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "分界线从 50% 拖到 75%，地平线位置不变，右图剩四分之一。",
      "方向键每次移动 1%，Home 和 End 完整显示一侧。",
      "横拖时允许纵向滚动，松手保留位置，Escape 和指针取消还原分界线。",
      "手柄直径从 24px 调到 48px 时，分界线百分比保持不变。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Drag from 50% to 75%. The horizon stays fixed with a quarter of the right image visible.",
      "Arrows move 1%. Home and End fully reveal either side.",
      "Allow vertical scrolling during horizontal drags. Release to keep the position or restore it on Escape or pointer cancellation.",
      "Increase the handle from 24px to 48px without changing the percentage.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
